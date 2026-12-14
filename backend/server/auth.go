package server

import (
	"context"
	"errors"
	"net/http"
	"strings"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/render"
	"github.com/kraftedhq/build-crm/crm"
	"github.com/kraftedhq/build-crm/crm/config"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/googleauth"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/jwttoken"
	queue "github.com/kraftedhq/build-crm/crm/internal/pkg/queues"
	"github.com/kraftedhq/build-crm/crm/internal/pkg/util"
	"github.com/theopenlane/utils/passwd"
	"go.opentelemetry.io/otel/trace"
	"go.uber.org/zap"
)

type CookieName string

type authHandler struct {
	googleCfg         googleauth.GoogleAuthProvider
	userRepo          crm.UserRepository
	cfg               config.Config
	tokenManager      jwttoken.JWTokenManager
	queue             queue.QueueHandler
	emailVerification crm.EmailVerificationRepository
	passwordRepo      crm.PasswordRepository
}

type signUpRequest struct {
	GenericRequest

	FullName        string    `json:"full_name"`
	Email           crm.Email `json:"email"`
	Password        string    `json:"password"`
	Phone           string    `json:"phone"`
	ConfirmPassword string    `json:"confirm_password"`
}

type updateUserRequest struct {
	GenericRequest

	FullName string `json:"full_name"`
	Password string `json:"password"`
	Phone    string `json:"phone"`
}

func (sr *signUpRequest) Validate() error {
	sr.Email = crm.Email(normalizeEmail(sr.Email.String()))
	if util.IsStringEmpty(sr.FullName) {
		return errors.New("name is required")
	}

	if len(sr.FullName) < 4 {
		return errors.New("name must be at least 4 characters long")
	}

	if util.IsStringEmpty(sr.Email.String()) {
		return errors.New("email is required")
	}

	if err := validateEmail("email", sr.Email.String()); err != nil {
		return errors.New("invalid email format")
	}

	if util.IsStringEmpty(sr.Password) {
		return errors.New("password is required")
	}

	if sr.Password != sr.ConfirmPassword {
		return errors.New("passwords do not match")
	}

	if passwd.Strength(sr.Password) < passwd.Moderate {
		return errors.New("password is too weak")
	}

	hashedPassword, err := crm.HashPassword(sr.Password)
	if err != nil {
		return errors.New("could not hash password")
	}

	sr.Password = hashedPassword

	return nil
}

type loginRequest struct {
	GenericRequest
	Email    string `json:"email"`
	Password string `json:"password"`

	Code string `json:"code"`
}

func (l *loginRequest) Validate(provider string) error {
	if provider == "email" {
		l.Email = normalizeEmail(l.Email)
		if l.Email == "" {
			return errors.New("email is required")
		}

		if l.Password == "" {
			return errors.New("password is required")
		}

		if err := validateEmail("email", l.Email); err != nil {
			return errors.New("invalid email format")
		}

		return nil
	}

	if provider == "google" {
		if l.Code == "" {
			return errors.New("code is required")
		}

		return nil
	}

	return errors.New("unsupported provider")
}

// @Description Authenticate a user with an OAuth2 provider or email and password.
// @Tags Auth
// @Accept json
// @Produce json
// @Param provider path string true "Authentication provider (google or email)"
// @Param loginRequest body loginRequest true "Login request body"
// @Success 200 {object} fetchUserResponse "Login successful"
// @Failure 400 {object} APIStatus "Invalid provider or request body"
// @Failure 401 {object} APIStatus "Invalid email or password"
// @Failure 500 {object} APIStatus "Internal server error"
// @Router /v1/auth/connect/{provider} [post]
func (a *authHandler) login(ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter, r *http.Request,
) (render.Renderer, Status) {
	provider := chi.URLParam(r, "provider")

	logger = logger.With(zap.String("provider", provider))

	logger.Debug("Authenticating user")

	// Validate provider
	if provider != "google" && provider != "email" {
		return newAPIStatus(http.StatusBadRequest, "unsupported provider"), StatusFailed
	}

	req := new(loginRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(provider); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	// Route to appropriate login handler
	switch provider {
	case "google":
		return a.loginWithGoogle(ctx, logger, req)
	case "email":
		return a.loginWithEmail(ctx, logger, req)
	default:
		return newAPIStatus(http.StatusBadRequest, "unsupported provider"), StatusFailed
	}
}

func (a *authHandler) loginWithGoogle(
	ctx context.Context,
	logger *zap.Logger,
	req *loginRequest,
) (render.Renderer, Status) {
	token, err := a.googleCfg.Validate(ctx, googleauth.ValidateOptions{
		Code: req.Code,
	})
	if err != nil {
		logger.Error("could not exchange token", zap.Error(err))

		return newAPIStatus(
			http.StatusBadRequest,
			"could not verify your sign in with Google",
		), StatusFailed
	}

	u, err := a.googleCfg.User(ctx, token)
	if err != nil {
		logger.Error("could not fetch user details from google", zap.Error(err))

		return newAPIStatus(
			http.StatusBadRequest,
			"could not fetch user details from oauth2 provider",
		), StatusFailed
	}

	user := &crm.User{
		Email:    u.Email,
		FullName: u.FullName,
	}

	return a.getOrCreateUser(ctx, logger, user)
}

func (a *authHandler) loginWithEmail(ctx context.Context, logger *zap.Logger, req *loginRequest,
) (render.Renderer, Status) {
	opts := &crm.FindUserOptions{
		Email: crm.Email(req.Email),
	}

	user, err := a.userRepo.List(ctx, opts)
	if err != nil {
		if errors.Is(err, crm.ErrUserNotFound) {
			logger.Debug("user not found", zap.String("email", req.Email))
			return newAPIStatus(http.StatusUnauthorized, "invalid email or password"), StatusFailed
		}

		logger.Error("error fetching user", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"an error occurred while logging in",
		), StatusFailed
	}

	userPassword, err := a.passwordRepo.List(ctx, user.ID)
	if err != nil {
		logger.Error("error fetching user password", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"an error occurred while logging in",
		), StatusFailed
	}

	_, err = crm.ComparePasswordAndHash(req.Password, userPassword.UserPassword)
	if err != nil {
		logger.Debug("invalid password", zap.String("email", req.Email))
		return newAPIStatus(http.StatusUnauthorized, "invalid email or password"), StatusFailed
	}

	return a.generateUserToken(user, logger)
}

func (a *authHandler) getOrCreateUser(
	ctx context.Context,
	logger *zap.Logger,
	user *crm.User,
) (render.Renderer, Status) {
	_, err := a.userRepo.Create(ctx, user)
	if errors.Is(err, crm.ErrUserExists) {
		user, err := a.userRepo.List(ctx, &crm.FindUserOptions{
			Email: user.Email,
		})
		if err != nil {
			logger.Error("an error occurred while fetching user", zap.Error(err))

			return newAPIStatus(
				http.StatusInternalServerError,
				"an error occurred while logging user into app",
			), StatusFailed
		}

		return a.generateUserToken(user, logger)
	}

	if err != nil {
		logger.Error("an error occurred while creating user", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError, "an error occurred while creating user"), StatusFailed
	}

	return a.generateUserToken(user, logger)
}

// @Description FetchCurrentUser retrieves the currently authenticated user's details.
// @Tags Auth
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Success 200 {object} fetchUserResponse "Fetched current user"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Internal server error"
// @Router /v1/auth/account/me [get]
func (a *authHandler) fetchCurrentUser(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	logger.Debug("fetching current user")

	user := getUserFromContext(ctx)

	userResponse := User{
		ID:        user.ID.String(),
		Username:  user.FullName,
		Email:     user.Email.String(),
		FullName:  user.FullName,
		Phone:     strings.Join(user.PhoneNumber, ", "),
		CreatedAt: user.CreatedAt,
		Metadata:  user.Metadata,
	}
	if user.Metadata != nil {
		userResponse.RoleName = string(user.Metadata.UserRole)
	}

	return fetchUserResponse{
		User:      userResponse,
		APIStatus: newAPIStatus(http.StatusOK, "fetched current user"),
	}, StatusSuccess
}

// @Description EditProfile updates the current user's profile and password.
// @Tags Auth
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param updateUserRequest body updateUserRequest true "Updated profile details"
// @Success 200 {object} UserResponse "User details updated successfully"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 500 {object} APIStatus "Could not update user details"
// @Router /v1/auth/account/edit [patch]
func (a authHandler) editProfile(ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter, r *http.Request,
) (render.Renderer, Status) {
	logger.Debug("updating the user profile")

	currentUsuser := getUserFromContext(ctx)
	req := new(updateUserRequest)

	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	user := &crm.User{
		ID:          currentUsuser.ID,
		FullName:    req.FullName,
		PhoneNumber: []string{req.Phone},
	}

	updatedUser, err := a.userRepo.Update(ctx, user)
	if err != nil {
		logger.Error("an error occurred while updating the user", zap.Error(err))

		return newAPIStatus(http.StatusInternalServerError,
			"Could not update user details"), StatusFailed
	}

	hashedPassword, err := crm.HashPassword(req.Password)
	if err != nil {
		logger.Debug("failed to hash password", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "failed to hash password"), StatusFailed
	}

	password := &crm.Password{
		UserID:       currentUsuser.ID,
		UserPassword: hashedPassword,
	}

	err = a.passwordRepo.Update(ctx, password)
	if err != nil {
		logger.Debug("failed to update the password", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"failed to update user paasword",
		), StatusFailed
	}

	return UserResponse{
		User:      updatedUser,
		APIStatus: newAPIStatus(http.StatusOK, "User details updated successfully"),
	}, StatusSuccess
}

func (a *authHandler) generateUserToken(
	user *crm.User,
	logger *zap.Logger,
) (render.Renderer, Status) {
	token, err := a.tokenManager.GenerateJWToken(jwttoken.JWTokenData{
		UserID: user.ID,
	})
	if err != nil {
		logger.Error("an error occurred while generating jwt token", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"an error occurred while generating jwt token",
		), StatusFailed
	}

	userResponse := User{
		ID:        user.ID.String(),
		Username:  user.FullName,
		Email:     user.Email.String(),
		FullName:  user.FullName,
		CreatedAt: user.CreatedAt,
		Metadata:  user.Metadata,
		RoleName:  string(user.Metadata.UserRole),
	}

	resp := fetchUserResponse{
		User:      userResponse,
		APIStatus: newAPIStatus(http.StatusOK, "login successful"),
		Token:     token.Token,
	}

	return resp, StatusSuccess
}

// @Description EmailSignUp creates a user account using email and password.
// @Tags Auth
// @Accept json
// @Produce json
// @Param signUpRequest body signUpRequest true "User registration details"
// @Success 200 {object} fetchUserResponse "Account created successfully"
// @Failure 400 {object} APIStatus "Invalid request body or weak password"
// @Failure 409 {object} APIStatus "Account already exists"
// @Failure 500 {object} APIStatus "Could not create account"
// @Router /v1/auth/register [post]
func (a *authHandler) emailSignUp(ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter, r *http.Request,
) (render.Renderer, Status) {
	logger.Debug("creating user ( email + password )")

	req := new(signUpRequest)

	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	user := &crm.User{
		Email:       req.Email,
		FullName:    req.FullName,
		Status:      crm.UserStatusActive,
		PhoneNumber: []string{req.Phone},
		Roles:       []crm.UserRole{},
		Metadata: &crm.UserMetadata{
			UserRole: "ADMIN",
		},
	}

	user, err := a.userRepo.Create(ctx, user)
	if errors.Is(err, crm.ErrUserExists) {
		return newAPIStatus(
			http.StatusConflict,
			"Account already exists. Please use a different email",
		), StatusFailed
	}

	if err != nil {
		logger.Error("an error occurred while creating user account", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create an account at this time. an error occurred",
		), StatusFailed
	}

	if user == nil {
		logger.Error("user repository returned nil user without error")

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not create an account at this time. an error occurred",
		), StatusFailed
	}

	hashPassword, err := crm.HashPassword(req.Password)
	if err != nil {
		logger.Error("failed to save passsword", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "failed to save password"), StatusFailed
	}

	userPassword := &crm.Password{
		UserPassword: hashPassword,
		UserID:       user.ID,
	}

	err = a.passwordRepo.Create(ctx, userPassword)
	if err != nil {
		logger.Error("failed to save password", zap.Error(err))
		return newAPIStatus(http.StatusInternalServerError, "failed to save password"), StatusFailed
	}

	_ = a.sendVerificationEmail(user, logger)

	return a.generateUserToken(user, logger)
}

func (a *authHandler) sendVerificationEmail(user *crm.User, logger *zap.Logger) error {
	if user.EmailVerifiedAt != nil {
		return nil
	}

	token, err := crm.NewEmailVerification(user)
	if err != nil {
		logger.Error("could not generate email verification token", zap.Error(err))
		return nil
	}

	if err := a.emailVerification.Create(context.Background(), token); err != nil {
		logger.Error("could not store email verification token", zap.Error(err))
		return errors.New("could not store verification token")
	}

	return a.queue.Add(
		context.Background(),
		queue.QueueTopicVerifyEmail,
		queue.EmailVerificationOptions{
			UserID: user.ID,
			Token:  token.Token,
		},
	)
}

type inviteUserRequest struct {
	GenericRequest

	Email     crm.Email `json:"email"`
	FullName  string    `json:"full_name"`
	FirstName string    `json:"first_name"`
	OtherName string    `json:"other_name"`
	Telephone string    `json:"telephone"`
	Role      string    `json:"role"`
}

func (ir *inviteUserRequest) Validate() error {
	ir.Email = crm.Email(normalizeEmail(ir.Email.String()))
	if util.IsStringEmpty(ir.Email.String()) {
		return errors.New("email is required")
	}

	if err := validateEmail("email", ir.Email.String()); err != nil {
		return errors.New("invalid email format")
	}

	if util.IsStringEmpty(ir.Role) {
		return errors.New("role is required")
	}

	ir.FullName = strings.TrimSpace(ir.FullName)
	if util.IsStringEmpty(ir.FullName) {
		ir.FullName = strings.TrimSpace(ir.FirstName + " " + ir.OtherName)
	}

	if util.IsStringEmpty(ir.FullName) {
		return errors.New("full name is required")
	}

	return nil
}

// @Description Invite a user by email.
// @Tags Auth
// @Accept json
// @Produce json
// @Security ApiKeyAuth
// @Param inviteUserRequest body inviteUserRequest true "Invitation details"
// @Success 200 {object} APIStatus "Invitation sent successfully"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 401 {object} APIStatus "Unauthorized"
// @Failure 409 {object} APIStatus "User already exists"
// @Failure 500 {object} APIStatus "Could not send invitation"
// @Router /v1/auth/account/invite [post]
func (a *authHandler) inviteUserByEmail(ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter, r *http.Request,
) (render.Renderer, Status) {
	logger.Debug("inviting user by email")

	req := new(inviteUserRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	findOpts := &crm.FindUserOptions{Email: req.Email}

	_, err := a.userRepo.List(ctx, findOpts)
	if err == nil {
		return newAPIStatus(http.StatusConflict, "User already exists"), StatusFailed
	}

	if !errors.Is(err, crm.ErrUserNotFound) {
		logger.Error("error checking user existence", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not check user existence",
		), StatusFailed
	}

	phoneNumbers := []string{}
	if telephone := strings.TrimSpace(req.Telephone); telephone != "" {
		phoneNumbers = []string{telephone}
	}

	user := &crm.User{
		Email:       req.Email,
		FullName:    req.FullName,
		PhoneNumber: phoneNumbers,
		Status:      crm.UserStatusPending,
		Metadata: &crm.UserMetadata{
			UserRole: crm.RoleName(req.Role),
		},
	}

	_, err = a.userRepo.Create(ctx, user)
	if errors.Is(err, crm.ErrUserExists) {
		return newAPIStatus(http.StatusConflict, "User already exists"), StatusFailed
	}

	token, err := crm.NewEmailVerification(user)
	if err != nil {
		logger.Error("could not generate invite token", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not generate invite token",
		), StatusFailed
	}

	err = a.queue.Add(ctx, queue.QueueTopicInviteTeamMember, queue.InviteUserOptions{
		Email: req.Email,
		Token: token.Token,
	})
	if err != nil {
		logger.Error("failed to queue invite email", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"failed to send invitation email",
		), StatusFailed
	}

	return newAPIStatus(http.StatusOK, "Invitation sent successfully"), StatusSuccess
}

type resetPasswordRequest struct {
	GenericRequest
	Token           string `json:"token"`
	Password        string `json:"password"`
	ConfirmPassword string `json:"confirm_password"`
}

func (r *resetPasswordRequest) Validate() error {
	if util.IsStringEmpty(r.Token) {
		return errors.New("token is required")
	}

	if util.IsStringEmpty(r.Password) {
		return errors.New("password is required")
	}

	if r.Password != r.ConfirmPassword {
		return errors.New("passwords do not match")
	}

	if passwd.Strength(r.Password) < passwd.Moderate {
		return errors.New("password is too weak")
	}

	return nil
}

type requestPasswordResetRequest struct {
	GenericRequest
	Email string `json:"email"`
}

func (r *requestPasswordResetRequest) Validate() error {
	r.Email = normalizeEmail(r.Email)
	if util.IsStringEmpty(r.Email) {
		return errors.New("email is required")
	}

	if err := validateEmail("email", r.Email); err != nil {
		return errors.New("invalid email format")
	}

	return nil
}

// @Description RequestPasswordReset sends a password reset email when the account exists.
// @Tags Auth
// @Accept json
// @Produce json
// @Param requestPasswordResetRequest body requestPasswordResetRequest true "Password reset request"
// @Success 200 {object} APIStatus "Password reset email request accepted"
// @Failure 400 {object} APIStatus "Invalid request body"
// @Failure 500 {object} APIStatus "Could not send reset email"
// @Router /v1/auth/forgot-password [post]
func (a *authHandler) requestPasswordReset(
	ctx context.Context,
	span trace.Span,
	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	logger.Debug("requesting password reset")

	req := new(requestPasswordResetRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	user, err := a.userRepo.List(ctx, &crm.FindUserOptions{
		Email: crm.Email(req.Email),
	})
	if err != nil {
		if errors.Is(err, crm.ErrUserNotFound) {
			logger.Debug(
				"password reset requested for unknown email",
				zap.String("email", req.Email),
			)

			return newAPIStatus(
				http.StatusOK,
				"if an account exists, a reset email will be sent",
			), StatusSuccess
		}

		logger.Error("error fetching user for password reset", zap.Error(err))

		return newAPIStatus(http.StatusInternalServerError, "an error occurred"), StatusFailed
	}

	tokenData, err := a.tokenManager.GeneratePasswordResetToken(jwttoken.JWTokenData{
		UserID: user.ID,
	})
	if err != nil {
		logger.Error("could not generate password reset token", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not generate reset token",
		), StatusFailed
	}

	if err := a.queue.Add(ctx, queue.QueueTopicResetPassword, queue.ResetPasswordOptions{
		UserID: user.ID,
		Token:  tokenData.Token,
	}); err != nil {
		logger.Error("failed to queue password reset email", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"failed to send reset email",
		), StatusFailed
	}

	return newAPIStatus(
		http.StatusOK,
		"if an account exists, a reset email has been sent",
	), StatusSuccess
}

// @Description ResetPassword applies a new password using a valid reset token.
// @Tags Auth
// @Accept json
// @Produce json
// @Param resetPasswordRequest body resetPasswordRequest true "New password and reset token"
// @Success 200 {object} APIStatus "Password reset successfully"
// @Failure 400 {object} APIStatus "Invalid request body or reset token"
// @Failure 500 {object} APIStatus "Could not update password"
// @Router /v1/auth/reset-password [post]
func (a *authHandler) resetPassword(
	ctx context.Context,
	span trace.Span,

	logger *zap.Logger,
	w http.ResponseWriter,
	r *http.Request,
) (render.Renderer, Status) {
	logger.Debug("resetting password")

	req := new(resetPasswordRequest)
	if err := render.Bind(r, req); err != nil {
		return newAPIStatus(http.StatusBadRequest, "invalid request body"), StatusFailed
	}

	if err := req.Validate(); err != nil {
		return newAPIStatus(http.StatusBadRequest, err.Error()), StatusFailed
	}

	tokenData, err := a.tokenManager.ParsePasswordResetToken(req.Token)
	if err != nil {
		logger.Debug("invalid or expired reset token", zap.Error(err))
		return newAPIStatus(http.StatusBadRequest, "invalid or expired reset token"), StatusFailed
	}

	hashedPassword, err := crm.HashPassword(req.Password)
	if err != nil {
		logger.Error("failed to hash password", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"failed to process new password",
		), StatusFailed
	}

	if err := a.passwordRepo.Update(ctx, &crm.Password{
		UserID:       tokenData.UserID,
		UserPassword: hashedPassword,
	}); err != nil {
		logger.Error("failed to update password", zap.Error(err))

		return newAPIStatus(
			http.StatusInternalServerError,
			"could not update password",
		), StatusFailed
	}

	return newAPIStatus(http.StatusOK, "password reset successfully"), StatusSuccess
}

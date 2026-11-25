import { ArrowLeftIcon, ArrowRightIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { zodResolver } from '@hookform/resolvers/zod';
import { FC, useEffect, useState, WheelEvent } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

import ElevationOneImage from '../assets/elevation1.png';
import ElevationTwoImage from '../assets/elevation2.png';
import ElevationThreeImage from '../assets/elevation3.png';
import ElevationFourImage from '../assets/elevation4.png';
import { ErrorMessage } from '../components/ErrorMessage';
import { QuotationLabel } from '../components/Forms';
import { notifyError, notifySuccess } from '../components/toasts';
import { backendUrl } from '../config';
import {
  buildingTypes,
  claddingColors,
  claddingMaterials,
  concreteWallThicknessTypes,
  doorTypes,
  gutterringTypes,
  paintColours,
  roofColors,
  roofRidgeOptions,
  roofShapes,
  steelTypes,
  steps,
  wallMaterials
} from '../types';
import { FormDataSchema } from '../types/schemas';

type Inputs = z.infer<typeof FormDataSchema>;

const Quotation = () => {
  const [_previousStep, setPreviousStep] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [disabled, setDisabled] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ridgeOptions, setRidgeOptions] = useState(roofRidgeOptions.boxProfile);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    reset,
    trigger,
    formState: { errors }
  } = useForm<Inputs>({
    defaultValues: {
      guttering_needed: 'no',
      wall_one_cantilever_needed: 'no',
      wall_two_cantilever_needed: 'no',
      wall_three_cantilever_needed: 'no',
      wall_four_cantilever_needed: 'no',
      wall_one_walls_needed: 'no',
      wall_one_cladding_needed: 'no',
      wall_one_doors_needed: 'no',
      wall_two_walls_needed: 'no',
      wall_two_cladding_needed: 'no',
      wall_two_doors_needed: 'no',
      wall_three_walls_needed: 'no',
      wall_three_cladding_needed: 'no',
      wall_three_doors_needed: 'no',
      wall_four_walls_needed: 'no',
      wall_four_cladding_needed: 'no',
      wall_four_doors_needed: 'no',
      erection_services_needed: 'no',
      flooring_needed: 'no',
      roof_mono_pitch_degrees: 0,
      steel_paint_colour: '',
      internal_flooring_length: 0,
      internal_flooring_width: 0,
      external_flooring_length: 0,
      external_flooring_width: 0,
      steel_finish_type: 'No Finish',
      purlin_system: 'Timber'
    },
    resolver: zodResolver(FormDataSchema)
  });

  const wallOneCantileverNeededValue = watch('wall_one_cantilever_needed');
  const wallTwoCantileverNeededValue = watch('wall_two_cantilever_needed');
  const wallThreeCantileverNeededValue = watch('wall_three_cantilever_needed');
  const wallFourCantileverNeededValue = watch('wall_four_cantilever_needed');
  const wallOneCantileverValue = watch('wall_one_cantilever');
  const wallTwoCantileverValue = watch('wall_two_cantilever');
  const wallThreeCantileverValue = watch('wall_three_cantilever');
  const wallFourCantileverValue = watch('wall_four_cantilever');
  const gutteringNeededValue = watch('guttering_needed');
  const wallsOneNeededValue = watch('wall_one_walls_needed');
  const wallOneCladdingNeeded = watch('wall_one_cladding_needed');
  const wallOneCladdingMaterial = watch('wall_one_cladding_type');
  const wallOneDoorsNeededValue = watch('wall_one_doors_needed');
  const wallsTwoNeededValue = watch('wall_two_walls_needed');
  const wallTwoCladdingNeeded = watch('wall_two_cladding_needed');
  const wallTwoCladdingMaterial = watch('wall_two_cladding_type');
  const wallTwoDoorsNeededValue = watch('wall_two_doors_needed');
  const wallsThreeNeededValue = watch('wall_three_walls_needed');
  const wallThreeCladdingNeeded = watch('wall_three_cladding_needed');
  const wallThreeCladdingMaterial = watch('wall_three_cladding_type');
  const wallThreeDoorsNeededValue = watch('wall_three_doors_needed');
  const wallsFourNeededValue = watch('wall_four_walls_needed');
  const wallFourCladdingNeeded = watch('wall_four_cladding_needed');
  const wallFourCladdingMaterial = watch('wall_four_cladding_type');
  const wallFourDoorsNeededValue = watch('wall_four_doors_needed');
  const roofMaterialValue = watch('roof_cladding_material');
  const roofShapeValue = watch('roof_shape');
  const roofMonoPitchedDegreesValue = watch('roof_mono_pitch_degrees');
  const wallOneMaterialValue = watch('wall_one_material');
  const wallTwoMaterialValue = watch('wall_two_material');
  const wallThreeMaterialValue = watch('wall_three_material');
  const wallFourMaterialValue = watch('wall_four_material');
  const steelFinishValue = watch('steel_finish_type');
  const flooringNeededValue = watch('flooring_needed');
  const buildingHeightValue = watch('building_height');

  const processForm: SubmitHandler<Inputs> = async (data: any) => {
    data.building_height = parseFloat(data.building_height);
    data.building_width = parseFloat(data.building_width);
    data.bay_size = parseFloat(data.bay_size);

    try {
      const response = await fetch(`${backendUrl}/v1/create-quotation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
      });

      if (response.ok) {
        notifySuccess('Quotation form submitted successfully');
        reset();
      } else {
        const errorData = await response.json();
        notifyError(errorData.message || 'An error has occurred');
      }
    } catch (error: any) {
      notifyError(error.message);
    }
  };

  type FieldName = keyof Inputs;

  const next = async () => {
    const fields = steps[currentStep].fields;
    const output = await trigger(fields as FieldName[], { shouldFocus: true });

    if (!output) return;
    if (currentStep === 7) {
      setDisabled(true);
    }

    if (currentStep < steps.length - 1) {
      if (currentStep === steps.length - 2) {
        setDisabled(true);
        setLoading(true);
        await handleSubmit(processForm)();
      }
      setPreviousStep(currentStep);
      setCurrentStep((step) => step + 1);
    }
  };

  const prev = () => {
    if (currentStep === 7) {
      setCurrentStep(0);
    } else if (currentStep > 0) {
      setPreviousStep(currentStep);
      setCurrentStep((step) => step - 1);
    }
  };

  useEffect(() => {
    switch (roofMaterialValue) {
      case 'Box Profile Tin':
      case 'Box Profile Tin with Anti-Condensation':
        setRidgeOptions(roofRidgeOptions.boxProfile);
        break;
      case 'Composite Panel':
        setRidgeOptions(roofRidgeOptions.compositePanel);
        break;
      default:
        setRidgeOptions(roofRidgeOptions.boxProfile);
        break;
    }
  }, [roofMaterialValue]);

  const handleClick = () => {
    if (currentStep === 7) {
      navigate('/dashboard/quotations');
    } else {
      prev();
    }
  };

  return (
    <div className="mx-auto px-4 py-20 lg:w-8/12 lg:max-w-screen-xl">
      <nav aria-label="Progress">
        <ol role="list" className="space-y-4 md:flex md:space-x-8 md:space-y-0">
          {steps.map((step, index) => (
            <li key={step.name} className="md:flex-1">
              {currentStep > index ? (
                <div className="group flex w-full flex-col border-l-4 border-[#18bd5b] py-2 pl-4 transition-colors md:border-l-0 md:border-t-4 md:pb-0 md:pl-0 md:pt-4">
                  <span className="text-sm font-medium text-sky-600 transition-colors ">{step.id}</span>
                  <span className="text-sm font-medium">{step.name}</span>
                </div>
              ) : currentStep === index ? (
                <div
                  className="flex w-full flex-col border-l-4 border-primary py-2 pl-4 md:border-l-0 md:border-t-4 md:pb-0 md:pl-0 md:pt-4"
                  aria-current="step">
                  <span className="text-sm font-medium text-sky-600">{step.id}</span>
                  <span className="text-sm font-medium">{step.name}</span>
                </div>
              ) : (
                <div className="group flex w-full flex-col border-l-4 border-gray-200 py-2 pl-4 transition-colors md:border-l-0 md:border-t-4 md:pb-0 md:pl-0 md:pt-4">
                  <span className="text-sm font-medium text-gray-500 transition-colors">{step.id}</span>
                  <span className="text-sm font-medium">{step.name}</span>
                </div>
              )}
            </li>
          ))}
        </ol>
      </nav>

      {/* Form */}
      <form className="mt-12 py-12" onSubmit={handleSubmit(processForm)}>
        {currentStep === 0 && (
          <div>
            <h2 className="text-base font-semibold leading-7 text-gray-900">Personal Information</h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">Provide your personal details.</p>
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel required name="first_name" text="First Name" />

                <div className="mt-2">
                  <input
                    type="text"
                    id="first_name"
                    {...register('first_name')}
                    className={` input-class ${errors.first_name && 'border-red-500'}`}
                  />
                  {errors.first_name?.message && <ErrorMessage error={errors.first_name.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="other_name" required text="Last Name" />
                <div className="mt-2">
                  <input
                    type="text"
                    id="other_name"
                    {...register('other_name')}
                    className={`input-class ${errors.other_name && 'border-red-500'}`}
                  />
                  {errors.other_name?.message && <ErrorMessage error={errors.other_name.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="email_address" text="Email Address" required />
                <div className="mt-2">
                  <input
                    id="email_address"
                    type="email"
                    {...register('email_address')}
                    className={`input-class ${errors.email_address && 'border-red-500'}`}
                  />
                  {errors.email_address?.message && <ErrorMessage error={errors.email_address.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="phone_number" text="Telephone Number" />
                <div className="mt-2">
                  <input
                    id="phone_number"
                    type="tel"
                    {...register('phone_number')}
                    className={`input-class ${errors.phone_number && 'border-red-500'}`}
                  />
                  {errors.phone_number?.message && <ErrorMessage error={errors.phone_number.message} />}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 1 && (
          <div>
            <h2 className="text-base font-semibold leading-7 text-gray-900">Address</h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">Address where you can receive mail.</p>

            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel name="street_address" text="Address" required />
                <div className="mt-2">
                  <input
                    id="street_address"
                    type="text"
                    {...register('street_address')}
                    className={`input-class ${errors.street_address && 'border-red-500'}`}
                  />
                  {errors.street_address?.message && <ErrorMessage error={errors.street_address.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel text="Street Address Line 2" name="alternative_street_address" />
                <div className="mt-2">
                  <input
                    id="alternative_street_address"
                    type="text"
                    {...register('alternative_street_address')}
                    className={`input-class ${errors.alternative_street_address && 'border-red-500'}`}
                  />
                  {errors.alternative_street_address?.message && (
                    <ErrorMessage error={errors.alternative_street_address.message} />
                  )}
                </div>
              </div>

              <div className="sm:col-span-2 sm:col-start-1">
                <QuotationLabel name="city" text="Town / City" />
                <div className="mt-2">
                  <input type="text" id="city" {...register('city')} className="input-class" />
                  {errors.city?.message && <ErrorMessage error={errors.city.message} />}
                </div>
              </div>

              <div className="sm:col-span-2">
                <QuotationLabel text="County" name="province" />
                <div className="mt-2">
                  <input type="text" id="province" {...register('province')} className="input-class" />
                  {errors.province?.message && <ErrorMessage error={errors.province.message} />}
                </div>
              </div>

              <div className="sm:col-span-2">
                <QuotationLabel name="postal_code" text="Postal Code" />
                <div className="mt-2">
                  <input type="text" min={0} id="postal_code" {...register('postal_code')} className="input-class" />
                  {errors.postal_code?.message && <ErrorMessage error={errors.postal_code.message} />}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentStep === 2 && (
          <div>
            <h2 className="text-base font-semibold leading-7 text-gray-900">Structure Information</h2>
            <p className="mt-1 text-sm leading-6 text-gray-600">
              Details about the structure you would like to construct
            </p>

            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <div className="sm:col-span-3">
                <QuotationLabel name="building_type" text="Building Type" required />
                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="building_type" {...register('building_type')} className="select-class">
                      <option defaultValue="" disabled selected>
                        Select --
                      </option>
                      {buildingTypes.map((buildingType, index) => (
                        <option key={index} value={buildingType}>
                          {buildingType}
                        </option>
                      ))}
                    </select>
                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.building_type?.message && <ErrorMessage error={errors.building_type.message} />}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="bay_size" text="Bay Size" required />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="bay_size" {...register('bay_size')} className="select-class">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      <option value="4.57"> 15ft/4.57m</option>
                      <option value="6.1"> 20ft/6.1m</option>
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.bay_size?.message && <ErrorMessage error={errors.bay_size.message} />}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel text="How many bays do you want?" name="no_of_bays" required />
                <div className="mt-2">
                  <input
                    id="no_of_bays"
                    onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                    type="number"
                    min={0}
                    placeholder="0"
                    step="any"
                    {...register('no_of_bays')}
                    className={`form-class ${errors.no_of_bays && 'border-red-500'}`}
                  />
                  {errors.no_of_bays?.message && <ErrorMessage error={errors.no_of_bays.message} />}
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel text="Building Width" name="building_width" required />
                <div className="mt-2 flex flex-row">
                  <input
                    id="building_width"
                    onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                    type="number"
                    min={0.0}
                    placeholder="0.00"
                    {...register('building_width')}
                    className="w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                  />

                  <div className="relative z-20 w-1/4">
                    <select
                      id="building_width_units"
                      {...register('building_width_units')}
                      className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      <option value={'Feet'}>Feet</option>
                      <option value={'Metres'} selected>
                        Metres
                      </option>
                    </select>
                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className="h-4	" />
                    </span>
                  </div>
                </div>
                {errors.building_width?.message && <ErrorMessage error={errors.building_width.message} />}
                {errors.building_width_units?.message && <ErrorMessage error={errors.building_width_units?.message} />}
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel text="Building Height to the Eaves" name="building_height" required />
                <div className="mt-2 flex flex-row">
                  <input
                    id="building_height"
                    onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                    type="number"
                    step="any"
                    min={0.0}
                    placeholder="0.00"
                    {...register('building_height')}
                    className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                  />

                  <div className="relative z-20 w-1/4">
                    <select
                      id="building_height_units"
                      {...register('building_height_units')}
                      className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      <option value={'Feet'}>Feet</option>
                      <option value={'Metres'} selected>
                        Metres
                      </option>
                    </select>
                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className="h-4	" />
                    </span>
                  </div>
                </div>
                {errors.building_height?.message && <ErrorMessage error={errors.building_height.message} />}
                {errors.building_height_units?.message && (
                  <ErrorMessage error={errors.building_height_units?.message} />
                )}
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="roof_shape" text="Roof Shape" required />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="roof_shape" {...register('roof_shape')} className="select-class">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      {roofShapes.map((roofShape, index) => (
                        <option key={index} value={roofShape}>
                          {roofShape}
                        </option>
                      ))}
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.roof_shape?.message && <ErrorMessage error={errors.roof_shape.message} />}
                  </div>
                </div>
              </div>

              {roofShapeValue !== '' && roofShapeValue === 'Mono-pitch Roof' && (
                <div className="sm:col-span-3">
                  <QuotationLabel text="Roof Pitch Degrees" name="roof_mono_pitch_degrees" required />
                  <div className="mt-2 flex flex-row items-center">
                    <p className="mr-2">6</p>
                    <input
                      id="roof_mono_pitch_degrees"
                      type="range"
                      min={6}
                      step={0.1}
                      max={22}
                      defaultValue={6}
                      placeholder="0.00"
                      {...register('roof_mono_pitch_degrees')}
                      className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                    />
                    <p className="ml-2">22</p>
                  </div>
                  <p>Selected length: {roofMonoPitchedDegreesValue}</p>

                  {errors.roof_mono_pitch_degrees?.message && (
                    <ErrorMessage error={errors.roof_mono_pitch_degrees.message} />
                  )}
                </div>
              )}

              <div className="sm:col-span-3">
                <QuotationLabel text="Roof Cladding Material" name="roof_cladding_material" required />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select
                      id="roof_cladding_material"
                      {...register('roof_cladding_material')}
                      className="select-class">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      {claddingMaterials.map((material, index) => (
                        <option key={index} value={material}>
                          {material}
                        </option>
                      ))}
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.roof_cladding_material?.message && (
                      <ErrorMessage error={errors.roof_cladding_material.message} />
                    )}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="roof_color" text="Roof Colour" required />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="roof_color" {...register('roof_color')} className="select-class">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      {roofColors.map((roofColor, index) => (
                        <option key={index} value={roofColor}>
                          {roofColor}
                        </option>
                      ))}
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.roof_color?.message && <ErrorMessage error={errors.roof_color.message} />}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="ridge_type" text="Roof Ridge Type" required />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="ridge_type" {...register('ridge_type')} className="select-class">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      {ridgeOptions.map((ridge, index) => (
                        <option key={index} value={ridge}>
                          {ridge}
                        </option>
                      ))}
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.ridge_type?.message && <ErrorMessage error={errors.ridge_type.message} />}
                  </div>
                </div>
              </div>

              <div className="sm:col-span-3">
                <QuotationLabel name="steel_finish_type" text="Steel Finish" required />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="steel_finish_type" {...register('steel_finish_type')} className="select-class">
                      <option disabled value="" defaultValue="" selected>
                        Select --
                      </option>
                      {steelTypes.map((type, index) => (
                        <option key={index} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.steel_finish_type?.message && <ErrorMessage error={errors.steel_finish_type.message} />}
                  </div>
                </div>
              </div>

              {steelFinishValue !== 'Hot Dipped Galvanised' && steelFinishValue !== 'No Finish' && (
                <div className="sm:col-span-3">
                  <QuotationLabel name="steel_paint_colour" text="Steel Paint Colour" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select id="steel_paint_colour" {...register('steel_paint_colour')} className="select-class">
                        <option disabled value="" defaultValue="" selected>
                          Select --
                        </option>
                        {paintColours.map((color, index) => (
                          <option key={index} value={color}>
                            {color}
                          </option>
                        ))}
                      </select>

                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className=" h-4" />
                      </span>
                      {errors.steel_paint_colour?.message && <ErrorMessage error={errors.steel_paint_colour.message} />}
                    </div>
                  </div>
                </div>
              )}

              <div className="sm:col-span-3">
                <QuotationLabel name="purlin_system" text="Purlin System" required />

                <div className="mt-2">
                  <div className="relative z-20">
                    <select id="purlin_system" {...register('purlin_system')} className="select-class">
                      <option value="Timber">Timber</option>
                      <option value="Steel">Steel</option>
                    </select>

                    <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                      <ChevronDownIcon className=" h-4" />
                    </span>
                    {errors.purlin_system?.message && <ErrorMessage error={errors.purlin_system.message} />}
                  </div>
                </div>
              </div>

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">Guttering </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('guttering_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="guttering_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('guttering_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="guttering_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {gutteringNeededValue === 'yes' && (
                <div className="sm:col-span-3">
                  <QuotationLabel text="Guttering Type" name="guttering_type" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select id="guttering_type" {...register('guttering_type')} className="select-class">
                        <option disabled value="" defaultValue="" selected>
                          Select --
                        </option>
                        {gutterringTypes.map((type, index) => (
                          <option key={index} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className=" h-4" />
                      </span>
                      {errors.guttering_type?.message && <ErrorMessage error={errors.guttering_type.message} />}
                    </div>
                  </div>
                </div>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">Erection services required? </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('erection_services_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="erection_services_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('erection_services_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="erection_services_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">Is flooring required? </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('flooring_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="flooring_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('flooring_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="flooring_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {flooringNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel name="internal_flooring_width" text="Internal Flooring Width (m)" />
                    <div className="mt-2">
                      <input
                        id="internal_flooring_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        {...register('internal_flooring_width')}
                        className={`form-class ${errors.internal_flooring_width && 'border-red-500'}`}
                      />
                      {errors.internal_flooring_width?.message && (
                        <ErrorMessage error={errors.internal_flooring_width.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel name="internal_flooring_length" text="Internal Flooring Length (m)" />
                    <div className="mt-2">
                      <input
                        id="internal_flooring_length"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        {...register('internal_flooring_length')}
                        className={`form-class ${errors.internal_flooring_length && 'border-red-500'}`}
                      />
                      {errors.internal_flooring_length?.message && (
                        <ErrorMessage error={errors.internal_flooring_length.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel name="external_flooring_width" text="External Flooring Width (m)" />
                    <div className="mt-2">
                      <input
                        id="external_flooring_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        {...register('external_flooring_width')}
                        className={`form-class ${errors.external_flooring_width && 'border-red-500'}`}
                      />
                      {errors.external_flooring_width?.message && (
                        <ErrorMessage error={errors.external_flooring_width.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel name="external_flooring_length" text="External Flooring Length (m)" />
                    <div className="mt-2">
                      <input
                        id="external_flooring_length"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        {...register('external_flooring_length')}
                        className={`form-class ${errors.external_flooring_length && 'border-red-500'}`}
                      />
                      {errors.external_flooring_length?.message && (
                        <ErrorMessage error={errors.external_flooring_length.message} />
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {currentStep === 3 && (
          <div>
            <StepHeader mainText="Elevation One" />

            <img loading="lazy" src={ElevationOneImage} className="lg:w-1/2" alt="" />
            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require walls on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_walls_needed')}
                      type="radio"
                      id="wall_one_walls_needed_yes"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_one_walls_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_walls_needed')}
                      type="radio"
                      id="wall_one_walls_needed_no"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_one_walls_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallsOneNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Height" name="wall_one_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_one_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        max={buildingHeightValue}
                        placeholder="0.00"
                        {...register('wall_one_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_one_height_units"
                          {...register('wall_one_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_one_height?.message && <ErrorMessage error={errors.wall_one_height.message} />}
                    {errors.wall_one_height_units?.message && (
                      <ErrorMessage error={errors.wall_one_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Length" name="wall_one_length" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_one_length"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_one_length')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_one_length_units"
                          {...register('wall_one_length_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_one_length?.message && <ErrorMessage error={errors.wall_one_length.message} />}
                    {errors.wall_one_length_units?.message && (
                      <ErrorMessage error={errors.wall_one_length_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="wall_one_material" className="block text-sm font-semibold leading-6 text-gray-900">
                      Wall Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_one_material" {...register('wall_one_material')} className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {wallMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_one_material?.message && <ErrorMessage error={errors.wall_one_material.message} />}
                      </div>
                    </div>
                  </div>

                  {wallOneMaterialValue !== 'Stock Boarding' && (
                    <div className="sm:col-span-3">
                      <QuotationLabel text="Wall Thickness" name="wall_one_thickness" required />

                      <div className="mt-2">
                        <div className="relative z-20">
                          <select id="wall_one_thickness" {...register('wall_one_thickness')} className="select-class">
                            <option disabled value="" defaultValue="" selected>
                              Select --
                            </option>
                            {concreteWallThicknessTypes.map((type, index) => (
                              <option key={index} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                          <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                            <ChevronDownIcon className=" h-4" />
                          </span>
                          {errors.wall_one_thickness?.message && (
                            <ErrorMessage error={errors.wall_one_thickness.message} />
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require cladding on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_cladding_needed')}
                      type="radio"
                      id="wall_one_cladding_needed_yes"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_one_cladding_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_cladding_needed')}
                      type="radio"
                      id="wall_one_cladding_needed_no"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_one_cladding_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallOneCladdingNeeded === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="wall_one_cladding_type"
                      className="block text-sm font-semibold leading-6 text-gray-900">
                      Cladding Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select
                          id="wall_one_cladding_type"
                          {...register('wall_one_cladding_type')}
                          className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {claddingMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_one_cladding_type?.message && (
                          <ErrorMessage error={errors.wall_one_cladding_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  {wallOneCladdingMaterial !== 'Yorkshire Boarding' &&
                    wallOneCladdingMaterial !== 'Double-Lap Yorkshire Boarding' && (
                      <div className="sm:col-span-3">
                        <label
                          htmlFor="wall_one_cladding_colour"
                          className="block text-sm font-semibold leading-6 text-gray-900">
                          Cladding Colour
                        </label>

                        <div className="mt-2">
                          <div className="relative z-20">
                            <select
                              id="wall_one_cladding_colour"
                              {...register('wall_one_cladding_colour')}
                              className="select-class">
                              <option disabled value="" defaultValue="" selected>
                                Select --
                              </option>
                              {claddingColors.map((type, index) => (
                                <option key={index} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                            <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                              <ChevronDownIcon className=" h-4" />
                            </span>
                            {errors.wall_one_cladding_colour?.message && (
                              <ErrorMessage error={errors.wall_one_cladding_colour.message} />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_one_cladding_width" text="Cladding Width (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_one_cladding_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_one_cladding_width')}
                        className={`form-class ${errors.wall_one_cladding_width && 'border-red-500'}`}
                      />
                      {errors.wall_one_cladding_width?.message && (
                        <ErrorMessage error={errors.wall_one_cladding_width.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_one_cladding_height" text="Cladding Height (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_one_cladding_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_one_cladding_height')}
                        className={`form-class ${errors.wall_one_cladding_height && 'border-red-500'}`}
                      />
                      {errors.wall_one_cladding_height?.message && (
                        <ErrorMessage error={errors.wall_one_cladding_height.message} />
                      )}
                    </div>
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require doors on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_doors_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_one_doors_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_doors_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_one_doors_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallOneDoorsNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_one_door_quantity" text="Door Quantity" required />
                    <div className="mt-2">
                      <input
                        id="wall_one_door_quantity"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_one_door_quantity')}
                        className={`input-class ${errors.wall_one_door_quantity && 'border-red-500'}`}
                      />
                      {errors.wall_one_door_quantity?.message && (
                        <ErrorMessage error={errors.wall_one_door_quantity.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="wall_one_door_type" className="block text-sm font-semibold leading-6 text-gray-900">
                      Door Type
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_one_door_type" {...register('wall_one_door_type')} className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {doorTypes.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_one_door_type?.message && (
                          <ErrorMessage error={errors.wall_one_door_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Height" name="wall_one_door_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_one_door_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_one_door_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_one_door_height_units"
                          {...register('wall_one_door_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_one_door_height?.message && (
                      <ErrorMessage error={errors.wall_one_door_height.message} />
                    )}
                    {errors.wall_one_door_height_units?.message && (
                      <ErrorMessage error={errors.wall_one_door_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Width" name="wall_one_door_width" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_one_door_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_one_door_width')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_one_door_width_units"
                          {...register('wall_one_door_width_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_one_door_width?.message && <ErrorMessage error={errors.wall_one_door_width.message} />}
                    {errors.wall_one_door_width_units?.message && (
                      <ErrorMessage error={errors.wall_one_door_width_units?.message} />
                    )}
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">Cantilever </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_cantilever_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_one_cantilever_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_one_cantilever_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_one_cantilever_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallOneCantileverNeededValue == 'yes' && (
                <div className="sm:col-span-3">
                  <QuotationLabel text="Cantilever Length (m)" name="wall_one_cantilever" required />
                  <div className="mt-2 flex flex-row">
                    <p className=" mr-2">0.1</p>
                    <input
                      id="wall_one_cantilever"
                      type="range"
                      min={0.0}
                      step={0.1}
                      max={4.5}
                      placeholder="0.00"
                      {...register('wall_one_cantilever')}
                      className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                    />
                    <p className=" ml-2">4.5</p>
                  </div>
                  <p>Selected length: {wallOneCantileverValue}</p>

                  {errors.wall_one_cantilever?.message && <ErrorMessage error={errors.wall_one_cantilever.message} />}
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep === 4 && (
          <div>
            <StepHeader mainText="Elevation Two" />

            <img loading="lazy" src={ElevationTwoImage} className="lg:w-1/2" alt="" />

            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require walls on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_walls_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_two_walls_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_walls_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_two_walls_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallsTwoNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Height" name="wall_two_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_two_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_two_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_two_height_units"
                          {...register('wall_two_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_two_height?.message && <ErrorMessage error={errors.wall_two_height.message} />}
                    {errors.wall_two_height_units?.message && (
                      <ErrorMessage error={errors.wall_two_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Length" name="wall_two_length" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_two_length"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_two_length')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_two_length_units"
                          {...register('wall_two_length_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_two_length?.message && <ErrorMessage error={errors.wall_two_length.message} />}
                    {errors.wall_two_length_units?.message && (
                      <ErrorMessage error={errors.wall_two_length_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="wall_two_material" className="block text-sm font-semibold leading-6 text-gray-900">
                      Wall Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_two_material" {...register('wall_two_material')} className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {wallMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_two_material?.message && <ErrorMessage error={errors.wall_two_material.message} />}
                      </div>
                    </div>
                  </div>

                  {wallTwoMaterialValue !== 'Stock Boarding' && (
                    <div className="sm:col-span-3">
                      <QuotationLabel text="Wall Thickness" name="wall_two_thickness" required />

                      <div className="mt-2">
                        <div className="relative z-20">
                          <select id="wall_two_thickness" {...register('wall_two_thickness')} className="select-class">
                            <option disabled value="" defaultValue="" selected>
                              Select --
                            </option>
                            {concreteWallThicknessTypes.map((type, index) => (
                              <option key={index} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                          <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                            <ChevronDownIcon className=" h-4" />
                          </span>
                          {errors.wall_two_thickness?.message && (
                            <ErrorMessage error={errors.wall_two_thickness.message} />
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require cladding on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_cladding_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_two_cladding_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_cladding_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_two_cladding_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallTwoCladdingNeeded === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="wall_two_cladding_type"
                      className="block text-sm font-semibold leading-6 text-gray-900">
                      Cladding Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select
                          id="wall_two_cladding_type"
                          {...register('wall_two_cladding_type')}
                          className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {claddingMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_two_cladding_type?.message && (
                          <ErrorMessage error={errors.wall_two_cladding_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  {wallTwoCladdingMaterial !== 'Yorkshire Boarding' &&
                    wallTwoCladdingMaterial !== 'Double-Lap Yorkshire Boarding' && (
                      <div className="sm:col-span-3">
                        <label
                          htmlFor="wall_two_cladding_colour"
                          className="block text-sm font-semibold leading-6 text-gray-900">
                          Cladding Colour
                        </label>

                        <div className="mt-2">
                          <div className="relative z-20">
                            <select
                              id="wall_two_cladding_colour"
                              {...register('wall_two_cladding_colour')}
                              className="select-class">
                              <option disabled value="" defaultValue="" selected>
                                Select --
                              </option>
                              {claddingColors.map((type, index) => (
                                <option key={index} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                            <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                              <ChevronDownIcon className=" h-4" />
                            </span>
                            {errors.wall_two_cladding_colour?.message && (
                              <ErrorMessage error={errors.wall_two_cladding_colour.message} />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_two_cladding_width" text="Cladding Width (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_two_cladding_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_two_cladding_width')}
                        className={`form-class ${errors.wall_two_cladding_width && 'border-red-500'}`}
                      />
                      {errors.wall_two_cladding_width?.message && (
                        <ErrorMessage error={errors.wall_two_cladding_width.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_two_cladding_height" text="Cladding Height (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_two_cladding_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_two_cladding_height')}
                        className={`form-class ${errors.wall_two_cladding_height && 'border-red-500'}`}
                      />
                      {errors.wall_two_cladding_height?.message && (
                        <ErrorMessage error={errors.wall_two_cladding_height.message} />
                      )}
                    </div>
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require doors on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_doors_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_two_doors_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_doors_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_two_doors_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallTwoDoorsNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_two_door_quantity" text="Door Quantity" required />
                    <div className="mt-2">
                      <input
                        id="wall_two_door_quantity"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_two_door_quantity')}
                        className={`input-class ${errors.wall_two_door_quantity && 'border-red-500'}`}
                      />
                      {errors.wall_two_door_quantity?.message && (
                        <ErrorMessage error={errors.wall_two_door_quantity.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="wall_two_door_type" className="block text-sm font-semibold leading-6 text-gray-900">
                      Door Type
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_two_door_type" {...register('wall_two_door_type')} className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {doorTypes.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_two_door_type?.message && (
                          <ErrorMessage error={errors.wall_two_door_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Height" name="wall_two_door_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_two_door_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_two_door_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_two_door_height_units"
                          {...register('wall_two_door_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_two_door_height?.message && (
                      <ErrorMessage error={errors.wall_two_door_height.message} />
                    )}
                    {errors.wall_two_door_height_units?.message && (
                      <ErrorMessage error={errors.wall_two_door_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Width" name="wall_two_door_width" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_two_door_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_two_door_width')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_two_door_width_units"
                          {...register('wall_two_door_width_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_two_door_width?.message && <ErrorMessage error={errors.wall_two_door_width.message} />}
                    {errors.wall_two_door_width_units?.message && (
                      <ErrorMessage error={errors.wall_two_door_width_units?.message} />
                    )}
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">Cantilever </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_cantilever_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_two_cantilever_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_two_cantilever_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_two_cantilever_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallTwoCantileverNeededValue == 'yes' && (
                <div className="sm:col-span-3">
                  <QuotationLabel text="Cantilever Length (m)" name="wall_two_cantilever" required />
                  <div className="mt-2 flex flex-row">
                    <p className=" mr-2">0.1</p>
                    <input
                      id="wall_two_cantilever"
                      type="range"
                      min={0.0}
                      max={4.5}
                      step={0.1}
                      placeholder="0.00"
                      {...register('wall_two_cantilever')}
                      className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                    />
                    <p className=" ml-2">4.5</p>
                  </div>
                  <p>Selected length: {wallTwoCantileverValue}</p>

                  {errors.wall_two_cantilever?.message && <ErrorMessage error={errors.wall_two_cantilever.message} />}
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep === 5 && (
          <div>
            <StepHeader mainText="Elevation Three" />

            <img loading="lazy" src={ElevationThreeImage} className="lg:w-1/2" alt="" />

            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require walls on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_walls_needed')}
                      type="radio"
                      id="wall_three_walls_needed_yes"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_three_walls_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_walls_needed')}
                      type="radio"
                      id="wall_three_walls_needed"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_three_walls_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallsThreeNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Height" name="wall_three_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_three_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_three_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_three_height_units"
                          {...register('wall_three_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_three_height?.message && <ErrorMessage error={errors.wall_three_height.message} />}
                    {errors.wall_three_height_units?.message && (
                      <ErrorMessage error={errors.wall_three_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Length" name="wall_three_length" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_three_length"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_three_length')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_three_length_units"
                          {...register('wall_three_length_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_three_length?.message && <ErrorMessage error={errors.wall_three_length.message} />}
                    {errors.wall_three_length_units?.message && (
                      <ErrorMessage error={errors.wall_three_length_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="wall_three_material"
                      className="block text-sm font-semibold leading-6 text-gray-900">
                      Wall Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_three_material" {...register('wall_three_material')} className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {wallMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_three_material?.message && (
                          <ErrorMessage error={errors.wall_three_material.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  {wallThreeMaterialValue !== 'Stock Boarding' && (
                    <div className="sm:col-span-3">
                      <QuotationLabel text="Wall Thickness" name="wall_three_thickness" required />

                      <div className="mt-2">
                        <div className="relative z-20">
                          <select
                            id="wall_three_thickness"
                            {...register('wall_three_thickness')}
                            className="select-class">
                            <option disabled value="" defaultValue="" selected>
                              Select --
                            </option>
                            {concreteWallThicknessTypes.map((type, index) => (
                              <option key={index} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                          <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                            <ChevronDownIcon className=" h-4" />
                          </span>
                          {errors.wall_three_thickness?.message && (
                            <ErrorMessage error={errors.wall_three_thickness.message} />
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require cladding on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_cladding_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_three_cladding_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_cladding_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_three_cladding_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallThreeCladdingNeeded === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="wall_three_cladding_type"
                      className="block text-sm font-semibold leading-6 text-gray-900">
                      Cladding Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select
                          id="wall_three_cladding_type"
                          {...register('wall_three_cladding_type')}
                          className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {claddingMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_three_cladding_type?.message && (
                          <ErrorMessage error={errors.wall_three_cladding_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  {wallThreeCladdingMaterial !== 'Yorkshire Boarding' &&
                    wallThreeCladdingMaterial !== 'Double-Lap Yorkshire Boarding' && (
                      <div className="sm:col-span-3">
                        <label
                          htmlFor="wall_three_cladding_colour"
                          className="block text-sm font-semibold leading-6 text-gray-900">
                          Cladding Colour
                        </label>

                        <div className="mt-2">
                          <div className="relative z-20">
                            <select
                              id="wall_three_cladding_colour"
                              {...register('wall_three_cladding_colour')}
                              className="select-class">
                              <option disabled value="" defaultValue="" selected>
                                Select --
                              </option>
                              {claddingColors.map((type, index) => (
                                <option key={index} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                            <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                              <ChevronDownIcon className=" h-4" />
                            </span>
                            {errors.wall_three_cladding_colour?.message && (
                              <ErrorMessage error={errors.wall_three_cladding_colour.message} />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_three_cladding_width" text="Cladding Width (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_three_cladding_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_three_cladding_width')}
                        className={`form-class ${errors.wall_three_cladding_width && 'border-red-500'}`}
                      />
                      {errors.wall_three_cladding_width?.message && (
                        <ErrorMessage error={errors.wall_three_cladding_width.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_three_cladding_height" text="Cladding Height (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_three_cladding_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_three_cladding_height')}
                        className={`form-class ${errors.wall_three_cladding_height && 'border-red-500'}`}
                      />
                      {errors.wall_three_cladding_height?.message && (
                        <ErrorMessage error={errors.wall_three_cladding_height.message} />
                      )}
                    </div>
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require doors on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_doors_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_three_doors_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_doors_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_three_doors_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallThreeDoorsNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_three_door_quantity" text="Door Quantity" required />
                    <div className="mt-2">
                      <input
                        id="wall_three_door_quantity"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_three_door_quantity')}
                        className={`input-class ${errors.wall_three_door_quantity && 'border-red-500'}`}
                      />
                      {errors.wall_three_door_quantity?.message && (
                        <ErrorMessage error={errors.wall_three_door_quantity.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="wall_three_door_type"
                      className="block text-sm font-semibold leading-6 text-gray-900">
                      Door Type
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select
                          id="wall_three_door_type"
                          {...register('wall_three_door_type')}
                          className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {doorTypes.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_three_door_type?.message && (
                          <ErrorMessage error={errors.wall_three_door_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Height" name="wall_three_door_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_three_door_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_three_door_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_three_door_height_units"
                          {...register('wall_three_door_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>

                    {errors.wall_three_door_height?.message && (
                      <ErrorMessage error={errors.wall_three_door_height.message} />
                    )}
                    {errors.wall_three_door_height_units?.message && (
                      <ErrorMessage error={errors.wall_three_door_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Width" name="wall_three_door_width" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_three_door_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_three_door_width')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_three_door_width_units"
                          {...register('wall_three_door_width_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_three_door_width?.message && (
                      <ErrorMessage error={errors.wall_three_door_width.message} />
                    )}
                    {errors.wall_three_door_width_units?.message && (
                      <ErrorMessage error={errors.wall_three_door_width_units?.message} />
                    )}
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">Cantilever </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_cantilever_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_three_cantilever_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_three_cantilever_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_three_cantilever_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallThreeCantileverNeededValue == 'yes' && (
                <div className="sm:col-span-3">
                  <QuotationLabel text="Cantilever Length (m)" name="wall_three_cantilever" required />
                  <div className="mt-2 flex flex-row">
                    <p className=" mr-2">0.1</p>
                    <input
                      id="wall_three_cantilever"
                      type="range"
                      min={0.0}
                      step={0.1}
                      max={4.5}
                      placeholder="0.00"
                      {...register('wall_three_cantilever')}
                      className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                    />
                    <p className=" ml-2">4.5</p>
                  </div>
                  <p>Selected length: {wallThreeCantileverValue}</p>

                  {errors.wall_three_cantilever?.message && (
                    <ErrorMessage error={errors.wall_three_cantilever.message} />
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep === 6 && (
          <div>
            <StepHeader mainText="Elevation Four" />

            <img loading="lazy" src={ElevationFourImage} className="lg:w-1/2" alt="" />

            <div className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require walls on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_walls_needed')}
                      type="radio"
                      id="wall_four_walls_needed_yes"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_four_walls_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_walls_needed')}
                      type="radio"
                      value={'no'}
                      id="wall_four_walls_needed_no"
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_four_walls_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallsFourNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Height" name="wall_four_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_four_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_four_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_four_height_units"
                          {...register('wall_four_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_four_height?.message && <ErrorMessage error={errors.wall_four_height.message} />}
                    {errors.wall_four_height_units?.message && (
                      <ErrorMessage error={errors.wall_four_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Length" name="wall_four_length" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_four_length"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_four_length')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_four_length_units"
                          {...register('wall_four_length_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_four_length?.message && <ErrorMessage error={errors.wall_four_length.message} />}
                    {errors.wall_four_length_units?.message && (
                      <ErrorMessage error={errors.wall_four_length_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <label htmlFor="wall_four_material" className="block text-sm font-semibold leading-6 text-gray-900">
                      Wall Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_four_material" {...register('wall_four_material')} className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {wallMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_four_material?.message && (
                          <ErrorMessage error={errors.wall_four_material.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  {wallFourMaterialValue !== 'Stock Boarding' && (
                    <div className="sm:col-span-3">
                      <QuotationLabel text="Wall Thickness" name="wall_four_thickness" required />

                      <div className="mt-2">
                        <div className="relative z-20">
                          <select
                            id="wall_four_thickness"
                            {...register('wall_four_thickness')}
                            className="select-class">
                            <option disabled value="" defaultValue="" selected>
                              Select --
                            </option>
                            {concreteWallThicknessTypes.map((type, index) => (
                              <option key={index} value={type}>
                                {type}
                              </option>
                            ))}
                          </select>
                          <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                            <ChevronDownIcon className=" h-4" />
                          </span>
                          {errors.wall_four_thickness?.message && (
                            <ErrorMessage error={errors.wall_four_thickness.message} />
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require cladding on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_cladding_needed')}
                      type="radio"
                      value={'yes'}
                      id="wall_four_cladding_needed_yes"
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_four_cladding_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_cladding_needed')}
                      type="radio"
                      value={'no'}
                      id="wall_four_cladding_needed_no"
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_four_cladding_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallFourCladdingNeeded === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <label
                      htmlFor="wall_four_cladding_type"
                      className="block text-sm font-semibold leading-6 text-gray-900">
                      Cladding Material
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select
                          id="wall_four_cladding_type"
                          {...register('wall_four_cladding_type')}
                          className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {claddingMaterials.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_four_cladding_type?.message && (
                          <ErrorMessage error={errors.wall_four_cladding_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  {wallFourCladdingMaterial !== 'Yorkshire Boarding' &&
                    wallFourCladdingMaterial !== 'Double-Lap Yorkshire Boarding' && (
                      <div className="sm:col-span-3">
                        <label
                          htmlFor="wall_four_cladding_colour"
                          className="block text-sm font-semibold leading-6 text-gray-900">
                          Cladding Colour
                        </label>

                        <div className="mt-2">
                          <div className="relative z-20">
                            <select
                              id="wall_four_cladding_colour"
                              {...register('wall_four_cladding_colour')}
                              className="select-class">
                              <option disabled value="" defaultValue="" selected>
                                Select --
                              </option>
                              {claddingColors.map((type, index) => (
                                <option key={index} value={type}>
                                  {type}
                                </option>
                              ))}
                            </select>
                            <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                              <ChevronDownIcon className=" h-4" />
                            </span>
                            {errors.wall_four_cladding_colour?.message && (
                              <ErrorMessage error={errors.wall_four_cladding_colour.message} />
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_four_cladding_width" text="Cladding Width (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_four_cladding_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_four_cladding_width')}
                        className={`form-class ${errors.wall_four_cladding_width && 'border-red-500'}`}
                      />
                      {errors.wall_four_cladding_width?.message && (
                        <ErrorMessage error={errors.wall_four_cladding_width.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_four_cladding_height" text="Cladding Height (m)" />
                    <div className="mt-2">
                      <input
                        id="wall_four_cladding_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        step="any"
                        min={0}
                        placeholder="0"
                        {...register('wall_four_cladding_height')}
                        className={`form-class ${errors.wall_four_cladding_height && 'border-red-500'}`}
                      />
                      {errors.wall_four_cladding_height?.message && (
                        <ErrorMessage error={errors.wall_four_cladding_height.message} />
                      )}
                    </div>
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">
                  Do you require doors on this elevation?
                </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_doors_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_four_doors_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_doors_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_four_doors_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallFourDoorsNeededValue === 'yes' && (
                <>
                  <div className="sm:col-span-3">
                    <QuotationLabel name="wall_four_door_quantity" text="Door Quantity" required />
                    <div className="mt-2">
                      <input
                        id="wall_four_door_quantity"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_four_door_quantity')}
                        className={`input-class ${errors.wall_four_door_quantity && 'border-red-500'}`}
                      />
                      {errors.wall_four_door_quantity?.message && (
                        <ErrorMessage error={errors.wall_four_door_quantity.message} />
                      )}
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <label
                      htmlFor="wall_four_door_type"
                      className="block text-sm font-semibold leading-6 text-gray-900">
                      Door Type
                    </label>

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_four_door_type" {...register('wall_four_door_type')} className="select-class">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          {doorTypes.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.wall_four_door_type?.message && (
                          <ErrorMessage error={errors.wall_four_door_type.message} />
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Height" name="wall_four_door_height" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_four_door_height"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_four_door_height')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_four_door_height_units"
                          {...register('wall_four_door_height_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_four_door_height?.message && (
                      <ErrorMessage error={errors.wall_four_door_height.message} />
                    )}
                    {errors.wall_four_door_height_units?.message && (
                      <ErrorMessage error={errors.wall_four_door_height_units?.message} />
                    )}
                  </div>

                  <div className="sm:col-span-3">
                    <QuotationLabel text="Door Width" name="wall_four_door_width" required />
                    <div className="mt-2 flex flex-row">
                      <input
                        id="wall_four_door_width"
                        onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                        type="number"
                        min={0.0}
                        placeholder="0.00"
                        {...register('wall_four_door_width')}
                        className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                      />

                      <div className="relative z-20 w-1/4">
                        <select
                          id="wall_four_door_width_units"
                          {...register('wall_four_door_width_units')}
                          className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
                          <option disabled value="" defaultValue="" selected>
                            Select --
                          </option>
                          <option value={'Feet'}>Feet</option>
                          <option value={'Metres'} selected>
                            Metres
                          </option>
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className="h-4	" />
                        </span>
                      </div>
                    </div>
                    {errors.wall_four_door_width?.message && (
                      <ErrorMessage error={errors.wall_four_door_width.message} />
                    )}
                    {errors.wall_four_door_width_units?.message && (
                      <ErrorMessage error={errors.wall_four_door_width_units?.message} />
                    )}
                  </div>
                </>
              )}

              <fieldset className=" sm:col-span-3 ">
                <p className="block text-sm font-semibold leading-6 text-gray-900">Cantilever </p>

                <div className="mt-2  flex w-full flex-row justify-between lg:w-6/12">
                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_cantilever_needed')}
                      type="radio"
                      value={'yes'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600 "
                    />
                    <label htmlFor="wall_four_cantilever_needed_yes" className="ms-2 font-medium">
                      Yes
                    </label>
                  </div>

                  <div className="mb-4 flex items-center">
                    <input
                      {...register('wall_four_cantilever_needed')}
                      type="radio"
                      value={'no'}
                      className="h-4 w-4 border-gray-300 bg-gray-100 text-blue-600"
                    />
                    <label htmlFor="wall_four_cantilever_needed_no" className="ms-2 font-medium">
                      No
                    </label>
                  </div>
                </div>
              </fieldset>

              {wallFourCantileverNeededValue == 'yes' && (
                <div className="sm:col-span-3">
                  <QuotationLabel text="Cantilever Length (m)" name="wall_four_cantilever" required />
                  <div className="mt-2 flex flex-row">
                    <p className=" mr-2">0.1</p>
                    <input
                      id="wall_four_cantilever"
                      type="range"
                      min={0.0}
                      step={0.1}
                      max={4.5}
                      placeholder="0.00"
                      {...register('wall_four_cantilever')}
                      className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                    />
                    <p className=" ml-2">4.5</p>
                  </div>
                  <p>Selected length: {wallFourCantileverValue}</p>

                  {errors.wall_four_cantilever?.message && <ErrorMessage error={errors.wall_four_cantilever.message} />}
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep === 7 && (
          <>
            <h2 className="text-base font-semibold leading-7 text-gray-900">
              Your information has been successfully processed!
            </h2>
            <p className="mb-10 mt-1 text-sm leading-6 text-gray-600">
              The RB Buildings team will be in touch within 48 hours.{' '}
            </p>
          </>
        )}
      </form>

      {/* Navigation */}
      <div className="mt-8 pt-5">
        <div className="flex justify-between">
          {currentStep != 0 && currentStep != 7 && (
            <button
              type="button"
              onClick={handleClick}
              className="inline-flex items-center justify-center rounded bg-primary px-5 py-2 text-center font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
              <ArrowLeftIcon className="mr-2 h-4" />
              Back
            </button>
          )}
          {currentStep !== 7 && (
            <button
              type="button"
              onClick={next}
              disabled={disabled || currentStep === steps.length - 1}
              className="right-0 inline-flex items-center justify-end rounded bg-primary px-5 py-2 text-center font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
              <span className=" flex flex-row">
                {currentStep === 6 ? 'Finish' : 'Continue'}

                {loading && currentStep === 6 && (
                  <svg
                    className="-ml-1 mr-2 h-5 w-5 animate-spin text-black"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24">
                    <circle
                      className="opacity-25"
                      stroke="currentColor"
                      strokeWidth="4"
                      cx="12"
                      cy="12"
                      r="10"></circle>
                    <path className="opacity-75" fill="#fff" d="M4 12a8 8 0 018-8v8H4z"></path>
                  </svg>
                )}
              </span>
              {currentStep != 6 && <ArrowRightIcon className="ml-2 h-4" />}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Quotation;

interface StepHeaderProps {
  mainText: string;
}

const StepHeader: FC<StepHeaderProps> = ({ mainText }) => {
  return <h2 className="text-base font-semibold leading-7 text-gray-900">{mainText}</h2>;
};

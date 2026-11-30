import { FC } from 'react';

interface CustomerNoteProps {
  pdfRef?: any;
  data?: any;
}

const CustomerNote: FC<CustomerNoteProps> = ({ pdfRef, data }) => {
  return (
    <div
      className=" h-screen w-screen min-w-full text-base text-[#000]"
      style={{ letterSpacing: '0.000001px', fontFamily: 'serif' }}
      ref={pdfRef}
      id="note">
      <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br />
      <br /> <br /> <br /> <br /> <br /> <br /> <br />
      <br />
      <br />
      <br />
      <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br />
    </div>
  );
};

export default CustomerNote;

import { FC } from 'react';
import { BottomSection, TopSection } from '../../components/Notes';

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
      <TopSection data={data} />
      <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br />
      <br /> <br /> <br /> <br /> <br /> <br /> <br />
      <br />
      <br />
      <br />
      <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br /> <br />
      <BottomSection />
    </div>
  );
};

export default CustomerNote;

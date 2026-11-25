import { FC } from 'react';
import { BottomSection, TopSection } from '../../components/Notes';

interface PreviewNoteProps {
  data?: any;
}

const PreviewNote: FC<PreviewNoteProps> = ({ data }) => {
  return (
    <div className=" h-screen w-full min-w-full text-base text-[#000] " id="note">
      <div className="mt-6">
        <TopSection data={data} />
      </div>
      <BottomSection />
      <div className=" h-5 lg:h-20"></div>
    </div>
  );
};

export default PreviewNote;

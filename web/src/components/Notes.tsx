import { FC } from 'react';

import Signature from '../assets/sign.png';
import { formatDate, formatNumbers } from '../utils';
import ElevationWallDetails from './ElevationWallDetails';

export const ElevationTitle = ({ text }: { text: string }) => {
  return <h3 className=" mb-4 font-bold text-black-2">{text}</h3>;
};

interface TopSectionProps {
  data?: any;
}

export const TopSection: FC<TopSectionProps> = ({ data }) => {
  const VAT_RATE = 0.2;
  const totalAmount = data?.quotation_total * (1 + VAT_RATE);

  return (
    <>
      <div className=" flex flex-row items-end justify-between">
        <div className=" flex flex-col capitalize">
          <p>{data?.customer},</p>
          <p>{data?.street_address},</p>
          <p>{data?.city},</p>
          <p>{data?.province},</p>
          <p>{data?.postal_code}.</p>
        </div>
      </div>
      <p className="ml-[61%]" dangerouslySetInnerHTML={{ __html: formatDate(new Date()) }}></p>{' '}
      <p className=" my-4">
        Dear {data?.customer},
        <br className=" mb-2" />
        Thank you for your recent enquiry for a {data?.building_type.toLowerCase()}. We are pleased to enclose the
        details of our quotation.
      </p>
      <h1 className="text-xl font-bold">Details of Quotation</h1>
      <div className=" my-4">
        <p>
          To supply a steel-framed building {formatNumbers(data?.no_of_bays * data?.bay_size)} metres x{' '}
          {data?.building_width} metres x{data?.building_height} metres to the eaves.
        </p>

        <p>The building will consist of {data?.bay_size} bays.</p>
      </div>
      <div className=" my-4">
        <SectionTitle text="Foundations" />

        <p>
          The digging of pits and concrete for all necessary foundations, as per standard foundation size of{' '}
          {data?.foundation_size.replace(/^A-/, '')} metres
        </p>
      </div>
      <div className="my-4">
        <SectionTitle text="Steel Structure" />
        <ul className=" ml-4 list-disc">
          <ListItem title="Rafters" text={`${data?.rafters_steel_column_type} kg/m`} />
          <ListItem title="Legs" text={`${data?.legs_steel_column_type} kg/m`} />
          <ListItem title="Intermediates" text={`Using ${data?.rafters_steel_column_type} for structural support.`} />
          <ListItem
            title="Finish"
            text={`All steel work will be ${data?.steel_finish_type.toLowerCase()}. ${
              data?.steel_paint_colour ? `Painted in ${data?.steel_paint_colour.toLowerCase()}` : ''
            }`}
          />
        </ul>
      </div>
      <div className="my-4">
        <SectionTitle text="Roof" />
        <ul className=" ml-4 list-disc">
          <ListItem title="Shape" text={`${data?.roof_shape}.`} />
          <ListItem title="Material" text={`${data?.roof_cladding_material.toLowerCase()}.`} />
          <ListItem
            title="Purlins"
            text={`${data?.roof_purlins_size} tanalised timber purlins and ${data?.eaves_beam_steel_column_type} tanalised timber eaves beams.`}
          />
          <ListItem
            title="Fascia & Cleader Rails"
            text={`${data?.cleader_rail_type} timber fascia board and top-fix cleader rails.`}
          />

          <ListItem title="Ridge Type" text={`${data?.ridge_type.toLowerCase()}`} />
        </ul>
      </div>
      {data?.guttering_needed === 'yes' && (
        <div className="my-4">
          <SectionTitle text="Guttering" />
          <p>
            {data?.guttering_brand} {data?.guttering_type} guttering.
          </p>
          <p>Including brackets, downpipes, and layout in a straight line down to ground level.</p>
        </div>
      )}
      <div className="my-4">
        <SectionTitle text="Walls and Elevations Overview" />
        {data?.wall_one_walls_needed === 'yes' && (
          <>
            <ElevationWallDetails
              title="Elevation One Details"
              wallsNeeded={data?.wall_four_walls_needed === 'yes'}
              wallMaterial={data?.wall_four_material}
              wallHeight={data?.wall_four_height}
              wallThickness={data?.wall_four_thickness}
              claddingNeeded={data?.wall_four_cladding_needed === 'yes'}
              claddingType={data?.wall_four_cladding_type}
              doorsNeeded={data?.wall_four_doors_needed === 'yes'}
              doorQuantity={data?.wall_four_door_quantity}
              doorType={data?.wall_four_door_type}
              doorWidth={data?.wall_four_door_width}
              doorHeight={data?.wall_four_door_height}
              cantileverNeeded={data?.wall_four_cantilever_needed === 'yes'}
              cantileverSize={data?.wall_four_cantilever}
            />
          </>
        )}

        {data?.wall_two_walls_needed === 'yes' && (
          <>
            <ElevationWallDetails
              title="Elevation Two Details"
              wallsNeeded={data?.wall_two_walls_needed === 'yes'}
              wallMaterial={data?.wall_two_material}
              wallHeight={data?.wall_two_height}
              wallThickness={data?.wall_two_thickness}
              claddingNeeded={data?.wall_two_cladding_needed === 'yes'}
              claddingType={data?.wall_two_cladding_type}
              doorsNeeded={data?.wall_two_doors_needed === 'yes'}
              doorQuantity={data?.wall_two_door_quantity}
              doorType={data?.wall_two_door_type}
              doorWidth={data?.wall_two_door_width}
              doorHeight={data?.wall_two_door_height}
              cantileverNeeded={data?.wall_two_cantilever_needed === 'yes'}
              cantileverSize={data?.wall_two_cantilever}
            />
          </>
        )}

        {data?.wall_three_walls_needed === 'yes' && (
          <>
            <ElevationWallDetails
              title="Elevation Three Details"
              wallsNeeded={data?.wall_three_walls_needed === 'yes'}
              wallMaterial={data?.wall_three_material}
              wallHeight={data?.wall_three_height}
              wallThickness={data?.wall_three_thickness}
              claddingNeeded={data?.wall_three_cladding_needed === 'yes'}
              claddingType={data?.wall_three_cladding_type}
              doorsNeeded={data?.wall_three_doors_needed === 'yes'}
              doorQuantity={data?.wall_three_door_quantity}
              doorType={data?.wall_three_door_type}
              doorWidth={data?.wall_three_door_width}
              doorHeight={data?.wall_three_door_height}
              cantileverNeeded={data?.wall_three_cantilever_needed === 'yes'}
              cantileverSize={data?.wall_three_cantilever}
            />
          </>
        )}

        {data?.wall_four_walls_needed === 'yes' && (
          <>
            <ElevationWallDetails
              title="Elevation Four Details"
              wallsNeeded={data?.wall_four_walls_needed === 'yes'}
              wallMaterial={data?.wall_four_material}
              wallHeight={data?.wall_four_height}
              wallThickness={data?.wall_four_thickness}
              claddingNeeded={data?.wall_four_cladding_needed === 'yes'}
              claddingType={data?.wall_four_cladding_type}
              doorsNeeded={data?.wall_four_doors_needed === 'yes'}
              doorQuantity={data?.wall_four_door_quantity}
              doorType={data?.wall_four_door_type}
              doorWidth={data?.wall_four_door_width}
              doorHeight={data?.wall_four_door_height}
              cantileverNeeded={data?.wall_four_cantilever_needed === 'yes'}
              cantileverSize={data?.wall_four_cantilever}
            />
          </>
        )}
      </div>
      <div className="my-4">
        <SectionTitle text="Concrete Flooring" />
        <ul className=" ml-4 list-disc">
          <ListItem
            title="Dimensions"
            text={`Covering the building span: ${data?.building_width}m by ${data?.building_height}m`}
          />
          <ListItem title="Thickness" text={` Prepared and laid at 150mm thickness, using concrete.`} />
          <ListItem title="Finish" text={`To be power-floated to a smooth finish.`} />
        </ul>
      </div>
      <div className="my-4">
        <SectionTitle text="Fixings" />
        <p>
          Supplied with all necessary connection bolts, roof and cladding fixings, and a complete set of erection
          drawings.
        </p>
      </div>
      <div className="my-4">
        <SectionTitle text="Plant and Machinery" />

        <p>All plant hire has been allowed for within this quotation.</p>
        <p>However, it is the customer's responsibility to supply the required diesel.</p>
      </div>
      {data?.netting_quantity > 0 && (
        <div className="my-4">
          <SectionTitle text="Health & Safety" />

          <p>Safety nets will be used when installing the roof materials.</p>
        </div>
      )}
      <div className="my-4">
        <SectionTitle text="Total Price" />

        <p>
          All of the above for the sum of {totalAmount.toLocaleString('en-GB', { style: 'currency', currency: 'GBP' })}{' '}
          plus VAT.
        </p>
      </div>
    </>
  );
};

export const BottomSection = () => {
  return (
    <>
      <div className=" mt-10">
        <p className=" mb-3">
          Thank you for this opportunity of quoting. <br />
          This quote is as accurate as it can be on the day of writing to you.
          <br />
          However, we cannot guarantee material prices beyond 30 days and we may need additional revisions one month
          before commencement of work.
        </p>
        <p>If we can be of further assistance, please do not hesitate to contact us.</p>{' '}
      </div>
      <div className=" my-8">
        <img src={Signature} alt="" className=" h-40 w-auto" />
      </div>
      <div className=" mt-10 flex w-8/12 flex-col">
        <h5 className=" text-xl font-bold text-black">CE Marking </h5>
        <p>
          Are you aware that as of 1st July 2014; New European regulations for structural steel buildings came into
          force. All new buildings must be manufactured to various execution levels dependant on their use.
          <span className=" font-bold"> RB Buildings SW Ltd</span> is certified to manufacture up to execution level 2,
          after achieving their EN 1090 certification.
        </p>
      </div>
    </>
  );
};

export const SectionTitle = ({ text }: { text: string }) => {
  return <h4 className=" mb-2 mt-6 font-extrabold italic text-primary">{text}</h4>;
};

export const ListItem = ({ text, title }: { text: string; title: string }) => {
  return (
    <li className=" mb-2">
      <strong>{title}:</strong> {text}
    </li>
  );
};

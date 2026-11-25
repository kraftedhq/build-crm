import { TableData, TableRow } from '../../components/Tables';
import TableContainer from '../../components/Tables/TableContainer';

const QuotationTable = ({ data }: any) => {
  return (
    <TableContainer>
      <thead>
        <TableRow>
          <th className={`max-w-[220px] px-4 py-4 font-bold text-black`}>{''}</th>
          <th className={`max-w-[220px] px-4 py-4 font-bold text-black`}>Wall One</th>
          <th className={`max-w-[220px] px-4 py-4 font-bold text-black`}>Wall Two</th>
          <th className={`max-w-[220px] px-4 py-4 font-bold text-black`}>Wall Three</th>
          <th className={`max-w-[220px] px-4 py-4 font-bold text-black`}>Wall Four</th>
        </TableRow>
      </thead>

      <tbody className="capitalize">
        <tr>
          <td className=" px-4 py-3 font-bold text-black">Height</td>
          <TableData>
            {data?.data.wall_one_height * 1000} {data?.data.wall_one_height_units}
          </TableData>
          <TableData>
            {data?.data.wall_two_height * 1000} {data?.data.wall_two_height_units}
          </TableData>
          <TableData>
            {data?.data.wall_three_height} {data?.data.wall_three_height_units}
          </TableData>
          <TableData>
            {data?.data.wall_four_height} {data?.data.wall_four_height_units}
          </TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Width</td>
          <TableData>
            {data?.data.wall_one_length} {data?.data.wall_one_length_units}
          </TableData>
          <TableData>
            {data?.data.wall_two_length} {data?.data.two}
          </TableData>
          <TableData>
            {data?.data.wall_three_length} {data?.data.wall_three_length_units}
          </TableData>
          <TableData>
            {data?.data.wall_four_length} {data?.data.wall_four_length_units}
          </TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Thickness</td>
          <TableData>
            {data?.data.wall_one_thickness} {data?.data.wall_one_thickness_units}
          </TableData>
          <TableData>
            {data?.data.wall_two_thickness} {data?.data.wall_two_thickness_units}
          </TableData>
          <TableData>
            {data?.data.wall_three_thickness} {data?.data.wall_three_thickness_units}
          </TableData>
          <TableData>
            {data?.data.wall_four_thickness} {data?.data.wall_four_thickness_units}
          </TableData>
        </tr>
        <tr>
          <td className=" px-4 py-3 font-bold text-black">Wall Material</td>
          <TableData>{data?.data.wall_one_material}</TableData>
          <TableData>{data?.data.wall_two_material}</TableData>
          <TableData>{data?.data.wall_three_material}</TableData>
          <TableData>{data?.data.wall_four_material}</TableData>
        </tr>
        <tr>
          <td className=" px-4 py-3 font-bold text-black">Cladding Type</td>
          <TableData>{data?.data.wall_one_cladding_type}</TableData>
          <TableData>{data?.data.wall_two_cladding_type}</TableData>
          <TableData>{data?.data.wall_three_cladding_type}</TableData>
          <TableData>{data?.data.wall_four_cladding_type}</TableData>
        </tr>
        <tr>
          <td className=" px-4 py-3 font-bold text-black">Cladding Colour</td>
          <TableData>{data?.data.wall_one_cladding_colour}</TableData>
          <TableData>{data?.data.wall_two_cladding_colour}</TableData>
          <TableData>{data?.data.wall_three_cladding_colour}</TableData>
          <TableData>{data?.data.wall_four_cladding_colour}</TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Door Quantity</td>
          <TableData>{data?.data.wall_one_door_quantity}</TableData>
          <TableData>{data?.data.wall_two_door_quantity}</TableData>
          <TableData>{data?.data.wall_three_door_quantity}</TableData>
          <TableData>{data?.data.wall_four_door_quantity}</TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Door Type</td>
          <TableData>{data?.data.wall_one_door_type}</TableData>
          <TableData>{data?.data.wall_two_door_type}</TableData>
          <TableData>{data?.data.wall_three_door_type}</TableData>
          <TableData>{data?.data.wall_four_door_type}</TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Door Height</td>
          <TableData>
            {data?.data.wall_one_door_height} {data?.data.wall_one_door_height_units}
          </TableData>
          <TableData>
            {data?.data.wall_two_door_height} {data?.data.wall_two_door_height_units}
          </TableData>
          <TableData>
            {data?.data.wall_three_door_height} {data?.data.wall_three_door_height_units}
          </TableData>
          <TableData>
            {data?.data.wall_four_door_height} {data?.data.wall_four_door_height_units}
          </TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Door Width</td>
          <TableData>
            {data?.data.wall_one_door_width} {data?.data.wall_one_door_width_units}
          </TableData>
          <TableData>
            {data?.data.wall_two_door_width} {data?.data.wall_two_door_width_units}
          </TableData>
          <TableData>
            {data?.data.wall_three_door_width} {data?.data.wall_three_door_width_units}
          </TableData>
          <TableData>
            {data?.data.wall_four_door_width} {data?.data.wall_four_door_width_units}
          </TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Cantilever Needed</td>
          <TableData>{data?.data.wall_one_cantilever_needed}</TableData>
        </tr>

        <tr>
          <td className=" px-4 py-3 font-bold text-black">Cantilever</td>
          <TableData>
            {data?.data.wall_one_cantilever} {data?.data.wall_one_cantilever_units}
          </TableData>
        </tr>
      </tbody>
    </TableContainer>
  );
};

export default QuotationTable;

import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useState, WheelEvent } from 'react';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { z } from 'zod';
import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { QuotationLabel } from '../../components/Forms';
import { Loader } from '../../components/Loaders/TableLoader';
import { notifyError, notifySuccess } from '../../components/toasts';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePatchRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import {
  buildingTypes,
  claddingColors,
  claddingMaterials,
  concreteWallThicknessTypes,
  doorTypes,
  gutterringTypes,
  paintColours,
  quotationStatuses,
  roofColors,
  roofRidgeOptions,
  roofShapes,
  steelTypes,
  wallMaterials
} from '../../types';
import { EditQuotationSchema } from '../../types/schemas';

type Inputs = z.infer<typeof EditQuotationSchema>;

const EditQuotation = () => {
  const [loading, setLoading] = useState(false);
  const { number } = useParams();
  const { data, isLoading, isError } = useGetRequest(`quotations/${number}`, `quotations-${number}`);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors }
  } = useForm<Inputs>({
    defaultValues: {
      building_type: data?.data.building_type,
      status: data?.data.status,
      no_of_bays: data?.data.no_of_bays,
      building_width: data?.data.building_width,
      building_width_units: data?.data.building_width_units,
      building_height: data?.data.building_height,
      building_height_units: data?.data.building_height_units,
      roof_shape: data?.data.roof_shape,
      bay_size: data?.data.bay_size,
      steel_finish_type: data?.data.steel_finish_type,
      steel_paint_colour: data?.data.steel_paint_colour,
      roof_color: data?.data.roof_color,
      ridge_type: data?.data.ridge_type,
      roof_cladding_material: data?.data.roof_cladding_material,
      guttering_type: data?.data.guttering_type,
      wall_one_height: data?.data.wall_one_height,
      wall_one_height_units: data?.data.wall_one_height_units,
      wall_one_length: data?.data.wall_one_length,
      wall_one_length_units: data?.data.wall_one_length_units,
      wall_one_thickness: data?.data.wall_one_thickness,
      wall_one_material: data?.data.wall_one_material,
      wall_one_cladding_colour: data?.data.wall_one_cladding_colour,
      wall_one_cladding_type: data?.data.wall_one_cladding_type,
      wall_one_door_quantity: data?.data.wall_one_door_quantity,
      wall_one_door_type: data?.data.wall_one_door_type,
      wall_one_door_height: data?.data.wall_one_door_height,
      wall_one_door_height_units: data?.data.wall_one_door_height_units,
      wall_one_door_width: data?.data.wall_one_door_width,
      wall_one_door_width_units: data?.data.wall_one_door_width_units,
      wall_one_cantilever: data?.data.wall_one_cantilever,
      wall_two_cantilever: data?.data.wall_two_cantilever,
      wall_three_cantilever: data?.data.wall_three_cantilever,
      wall_four_cantilever: data?.data.wall_four_cantilever,
      wall_two_height: data?.data.wall_two_height,
      wall_two_height_units: data?.data.wall_two_height_units,
      wall_two_length: data?.data.wall_two_length,
      wall_two_length_units: data?.data.wall_two_length_units,
      wall_two_thickness: data?.data.wall_two_thickness,
      wall_two_material: data?.data.wall_two_material,
      wall_two_cladding_colour: data?.data.wall_two_cladding_colour,
      wall_two_cladding_type: data?.data.wall_two_cladding_type,
      wall_two_door_quantity: data?.data.wall_two_door_quantity,
      wall_two_door_type: data?.data.wall_two_door_type,
      wall_two_door_height: data?.data.wall_two_door_height,
      wall_two_door_height_units: data?.data.wall_two_door_height_units,
      wall_two_door_width: data?.data.wall_two_door_width,
      wall_two_door_width_units: data?.data.wall_two_door_width_units,
      wall_three_height: data?.data.wall_three_height,
      wall_three_height_units: data?.data.wall_three_height_units,
      wall_three_length: data?.data.wall_three_length,
      wall_three_length_units: data?.data.wall_three_length_units,
      wall_three_thickness: data?.data.wall_three_thickness,
      wall_three_material: data?.data.wall_three_material,
      wall_three_cladding_colour: data?.data.wall_three_cladding_colour,
      wall_three_cladding_type: data?.data.wall_three_cladding_type,
      wall_three_door_quantity: data?.data.wall_three_door_quantity,
      wall_three_door_type: data?.data.wall_three_door_type,
      wall_three_door_height: data?.data.wall_three_door_height,
      wall_three_door_height_units: data?.data.wall_three_door_height_units,
      wall_three_door_width: data?.data.wall_three_door_width,
      wall_three_door_width_units: data?.data.wall_three_door_width_units,
      wall_four_height: data?.data.wall_four_height,
      wall_four_height_units: data?.data.wall_four_height_units,
      wall_four_length: data?.data.wall_four_length,
      wall_four_length_units: data?.data.wall_four_length_units,
      wall_four_thickness: data?.data.wall_four_thickness,
      wall_four_material: data?.data.wall_four_material,
      wall_four_cladding_colour: data?.data.wall_four_cladding_colour,
      wall_four_cladding_type: data?.data.wall_four_cladding_type,
      wall_four_door_quantity: data?.data.wall_four_door_quantity,
      wall_four_door_type: data?.data.wall_four_door_type,
      wall_four_door_height: data?.data.wall_four_door_height,
      wall_four_door_height_units: data?.data.wall_four_door_height_units,
      wall_four_door_width: data?.data.wall_four_door_width,
      wall_four_door_width_units: data?.data.wall_four_door_width_units,
      roof_mono_pitch_degrees: data?.data.roof_mono_pitch_degrees,
      wall_four_cladding_height: data?.data.wall_four_cladding_height,
      wall_four_cladding_width: data?.data.wall_four_cladding_width,
      wall_one_cladding_height: data?.data.wall_one_cladding_height,
      wall_one_cladding_width: data?.data.wall_one_cladding_width,
      wall_three_cladding_height: data?.data.wall_three_cladding_height,
      wall_three_cladding_width: data?.data.wall_three_cladding_width,
      wall_two_cladding_height: data?.data.wall_two_cladding_height,
      wall_two_cladding_width: data?.data.wall_two_cladding_width
    },

    resolver: zodResolver(EditQuotationSchema)
  });

  const queryClient = useQueryClient();

  const { mutateAsync } = usePatchRequest({
    url: `quotations/${number}`,
    queryKey: `quotations-${number}`
  });

  const onSubmit = async (data: any) => {
    setLoading(true);
    if (data.wall_one_material != '') {
      data.wall_one_walls_needed = 'yes';
    }
    if (data.wall_two_material != '') {
      data.wall_two_walls_needed = 'yes';
    }
    if (data.wall_three_material != '') {
      data.wall_three_walls_needed = 'yes';
    }
    if (data.wall_four_material != '') {
      data.wall_four_walls_needed = 'yes';
    }

    queryClient.invalidateQueries({ queryKey: ['quotation_stats'] });
    queryClient.invalidateQueries({ queryKey: ['quotations'] });
    queryClient.invalidateQueries({ queryKey: [`quotations-${number}`] });

    try {
      await mutateAsync(data);
      notifySuccess('Quotation updated successfully');
      reset();
    } catch (error: any) {
      notifyError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const wallOneCantileverValue = watch('wall_one_cantilever');
  const wallTwoCantileverValue = watch('wall_two_cantilever');
  const wallThreeCantileverValue = watch('wall_three_cantilever');
  const wallFourCantileverValue = watch('wall_four_cantilever');
  const roofMonoPitchedDegreesValue = watch('roof_mono_pitch_degrees');
  const wallOneMaterialValue = watch('wall_one_material');
  const wallTwoMaterialValue = watch('wall_two_material');
  const wallThreeMaterialValue = watch('wall_three_material');
  const wallFourMaterialValue = watch('wall_four_material');

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Edit Quotation" primary={false} />
      <div className="max-w-full overflow-x-auto">
        {isLoading && <Loader />}
        {isError && <p>An error ocurred</p>}
        {data?.data === null && <p>No data</p>}

        <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
          <div className=" flex w-full flex-col lg:w-8/12">
            <form onSubmit={handleSubmit(onSubmit)} className=" mb-10">
              <div className="mb-4 mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                <Title text="Building Details" />
                <div className="sm:col-span-3">
                  <QuotationLabel name="status" text="Status" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        defaultValue={data?.data.status}
                        id="status"
                        {...register('status')}
                        className="select-class">
                        <option disabled value={data?.data.status} selected>
                          {data?.data.status}
                        </option>

                        {quotationStatuses.map((status) => (
                          <option key={status.value} value={status.value}>
                            {status.label}
                          </option>
                        ))}
                      </select>

                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className=" h-4" />
                      </span>
                      {errors.status?.message && <ErrorMessage error={errors.status.message} />}
                    </div>
                  </div>
                </div>
                <div className="sm:col-span-3">
                  <QuotationLabel name="building_type" text="Building Type" required />
                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        defaultValue={data?.data.building_type}
                        id="building_type"
                        {...register('building_type')}
                        className="select-class">
                        <option disabled value="">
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
                  <QuotationLabel text="Building Length" name="no_of_bays" required />
                  <div className="mt-2 flex flex-row">
                    <input
                      id="no_of_bays"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0}
                      defaultValue={data?.data.no_of_bays}
                      placeholder="0"
                      {...register('no_of_bays')}
                      className="mb-0 w-3/4 appearance-none rounded-l border border-r-0 border-gray-400  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />
                  </div>
                  {errors.no_of_bays?.message && <ErrorMessage error={errors.no_of_bays.message} />}
                </div>
                <div className="sm:col-span-3">
                  <QuotationLabel text="Building Width" name="building_width" required />
                  <div className="mt-2 flex flex-row">
                    <input
                      id="building_width"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0}
                      defaultValue={data?.data.building_width}
                      placeholder="0"
                      {...register('building_width')}
                      className="  w-3/4 appearance-none rounded-l border border-r-0 border-gray-400  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="building_width_units"
                        defaultValue={data?.data.building_width_units}
                        {...register('building_width_units')}
                        className=" relative z-20 w-full appearance-none rounded-r border border-gray-400 bg-transparent px-3 py-2 text-gray-900 outline-none">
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
                  {errors.building_width_units?.message && (
                    <ErrorMessage error={errors.building_width_units?.message} />
                  )}
                </div>
                <div className="sm:col-span-3">
                  <QuotationLabel text="Building Height" name="building_height" required />
                  <div className="mt-2 flex flex-row">
                    <input
                      id="building_height"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0}
                      defaultValue={data?.data.building_height}
                      placeholder="0"
                      {...register('building_height')}
                      className="mb-0 w-3/4 appearance-none rounded-l border border-r-0 border-gray-400  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="building_height_units"
                        defaultValue={data?.data.building_height_units}
                        {...register('building_height_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-400 bg-transparent px-3 text-gray-900 outline-none">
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
                  <QuotationLabel name="roof_shape" text="Roof Shape" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="roof_shape"
                        defaultValue={data?.data.roof_shape}
                        {...register('roof_shape')}
                        className="select-class">
                        <option disabled value="">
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

                {data?.data.roof_shape === 'Apex Roof' && (
                  <div className="sm:col-span-3">
                    <QuotationLabel name="roof_mono_pitch_degrees" text="Roof Pitch Degrees" required />
                    <div className="mt-2 flex flex-row">
                      <p className=" mr-2">6</p>
                      <input
                        id="roof_mono_pitch_degrees"
                        type="range"
                        min={6}
                        step={0.1}
                        max={22}
                        placeholder="0.00"
                        {...register('roof_mono_pitch_degrees')}
                        className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                      />
                      <p className=" ml-2">22</p>
                    </div>
                    <p>Selected length: {roofMonoPitchedDegreesValue}</p>

                    {errors.roof_mono_pitch_degrees?.message && (
                      <ErrorMessage error={errors.roof_mono_pitch_degrees.message} />
                    )}
                  </div>
                )}
                <div className="sm:col-span-3">
                  <QuotationLabel text="Roof Material" name="roof_cladding_material" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        defaultValue={data?.data.roof_cladding_material}
                        id="roof_cladding_material"
                        {...register('roof_cladding_material')}
                        className="select-class">
                        <option disabled value="">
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
                  <QuotationLabel name="roof_color" text="Roof Colour" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        defaultValue={data?.data.roof_color}
                        id="roof_color"
                        {...register('roof_color')}
                        className="select-class">
                        <option disabled value="">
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
                  <QuotationLabel name="steel_finish_type" text="Steel Finish" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="steel_finish_type"
                        defaultValue={data?.data.steel_finish_type}
                        {...register('steel_finish_type')}
                        className="select-class">
                        <option disabled value="" defaultValue="">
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="steel_paint_colour" text="Steel Paint Colour" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="steel_paint_colour"
                        defaultValue={data?.data.steel_paint_colour}
                        {...register('steel_paint_colour')}
                        className="select-class">
                        <option disabled value="">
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="ridge_type" text="Roof Ridge Type" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        defaultValue={data?.data.ridge_type}
                        id="ridge_type"
                        {...register('ridge_type')}
                        className="select-class">
                        <option disabled value="">
                          Select --
                        </option>

                        {roofRidgeOptions.boxProfile.map((roofColor, index) => (
                          <option key={index} value={roofColor}>
                            {roofColor}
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
                  <QuotationLabel name="bay_size" text="Bay Size" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="bay_size"
                        {...register('bay_size')}
                        defaultValue={data?.data.bay_size}
                        className="select-class">
                        <option disabled value="">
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
                  <QuotationLabel text="Guttering Type" name="guttering_type" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        defaultValue={data?.data.guttering_type}
                        id="guttering_type"
                        {...register('guttering_type')}
                        className="select-class">
                        <option disabled value="">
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

                <Title text="Wall/Elevation One Details" />

                <div className="sm:col-span-3">
                  <label htmlFor="wall_one_material" className="block text-sm font-semibold leading-6 text-gray-900">
                    Wall Material
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="wall_one_material"
                        {...register('wall_one_material')}
                        defaultValue={data?.data.wall_one_material}
                        className="select-class">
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

                {wallOneMaterialValue === 'Pre-Cast Concrete Panels' && (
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

                <div className="sm:col-span-3">
                  <QuotationLabel text="Wall Height" name="wall_one_height" required />
                  <div className="mt-2 flex flex-row">
                    <input
                      id="wall_one_height"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      max={data?.data.building_height}
                      min={0.0}
                      defaultValue={data?.data.wall_one_height}
                      placeholder="0.00"
                      {...register('wall_one_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_one_height_units"
                        defaultValue={data?.data.wall_one_height_units}
                        {...register('wall_one_height_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_one_length}
                      placeholder="0.00"
                      {...register('wall_one_length')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_one_length_units"
                        defaultValue={data?.data.wall_one_length_units}
                        {...register('wall_one_length_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                  <label
                    htmlFor="wall_one_cladding_type"
                    className="block text-sm font-semibold leading-6 text-gray-900">
                    Cladding Material
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="wall_one_cladding_type"
                        defaultValue={data?.data.wall_one_cladding_type}
                        {...register('wall_one_cladding_type')}
                        className="select-class">
                        <option disabled value="">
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
                        defaultValue={data?.data.wall_one_cladding_colour}
                        {...register('wall_one_cladding_colour')}
                        className="select-class">
                        <option disabled value="">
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_one_cladding_width" text="Cladding Width (m)" />
                  <div className="mt-2">
                    <input
                      id="wall_one_cladding_width"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step="any"
                      defaultValue={data?.data.wall_one_cladding_width}
                      min={0}
                      placeholder="0"
                      {...register('wall_one_cladding_width')}
                      className={`form-class ${errors.wall_one_cladding_width ? 'border-red-500' : ''}`}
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
                      defaultValue={data?.data.wall_one_cladding_height}
                      min={0}
                      placeholder="0"
                      {...register('wall_one_cladding_height')}
                      className={`form-class ${errors.wall_one_cladding_height ? 'border-red-500' : ''}`}
                    />
                    {errors.wall_one_cladding_height?.message && (
                      <ErrorMessage error={errors.wall_one_cladding_height.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_one_door_quantity" text="Door Quantity" required />
                  <div className="mt-2">
                    <input
                      id="wall_one_door_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_one_door_quantity}
                      placeholder="0.00"
                      {...register('wall_one_door_quantity')}
                      className={`input-class ${errors.wall_one_door_quantity ? 'border-red-500' : ''}`}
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
                      <select
                        id="wall_one_door_type"
                        defaultValue={data?.data.wall_one_door_type}
                        {...register('wall_one_door_type')}
                        className="select-class">
                        <option disabled value="">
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
                      {errors.wall_one_door_type?.message && <ErrorMessage error={errors.wall_one_door_type.message} />}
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_one_door_height}
                      placeholder="0.00"
                      {...register('wall_one_door_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_one_door_height_units"
                        {...register('wall_one_door_height_units')}
                        defaultValue={data?.data.wall_one_door_height_units}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                  {errors.wall_one_door_height?.message && <ErrorMessage error={errors.wall_one_door_height.message} />}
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_one_door_width}
                      placeholder="0.00"
                      {...register('wall_one_door_width')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_one_door_width_units"
                        {...register('wall_one_door_width_units')}
                        defaultValue={data?.data.wall_one_door_width_units}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                <div className="sm:col-span-3">
                  <QuotationLabel text="Cantilever Length (m)" name="wall_one_cantilever" required />
                  <div className="mt-2 flex flex-row">
                    <p className=" mr-2">0.1</p>
                    <input
                      id="wall_one_cantilever"
                      type="range"
                      min={0.0}
                      defaultValue={data?.data.wall_one_cantilever}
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

                <Title text="Wall/Elevation Two Details" />
                <div className="sm:col-span-3">
                  <label htmlFor="wall_two_material" className="block text-sm font-semibold leading-6 text-gray-900">
                    Wall Material
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select id="wall_two_material" {...register('wall_two_material')} className="select-class">
                        <option disabled value="" defaultValue="">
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

                {wallTwoMaterialValue === 'Pre-Cast Concrete Panels' && (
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

                <div className="sm:col-span-3">
                  <QuotationLabel text="Wall Height" name="wall_two_height" required />
                  <div className="mt-2 flex flex-row">
                    <input
                      id="wall_two_height"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      max={data?.data.building_height}
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_two_height}
                      placeholder="0.00"
                      {...register('wall_two_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_two_height_units"
                        {...register('wall_two_height_units')}
                        defaultValue={data?.data.wall_two_height_units}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_two_length}
                      placeholder="0.00"
                      {...register('wall_two_length')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_two_length_units"
                        defaultValue={data?.data.wall_two_length_units}
                        {...register('wall_two_length_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                        defaultValue={data?.data.wall_two_cladding_type}
                        className="select-class">
                        <option disabled value="">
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
                        defaultValue={data?.data.wall_two_cladding_colour}
                        className="select-class">
                        <option disabled value="">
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_two_cladding_width" text="Cladding Width (m)" />
                  <div className="mt-2">
                    <input
                      id="wall_two_cladding_width"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step="any"
                      defaultValue={data?.data.wall_two_cladding_width}
                      min={0}
                      placeholder="0"
                      {...register('wall_two_cladding_width')}
                      className={`form-class ${errors.wall_two_cladding_width ? 'border-red-500' : ''}`}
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
                      defaultValue={data?.data.wall_two_cladding_height}
                      min={0}
                      placeholder="0"
                      {...register('wall_two_cladding_height')}
                      className={`form-class ${errors.wall_two_cladding_height ? 'border-red-500' : ''}`}
                    />
                    {errors.wall_two_cladding_height?.message && (
                      <ErrorMessage error={errors.wall_two_cladding_height.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_two_door_quantity" text="Door Quantity" required />
                  <div className="mt-2">
                    <input
                      id="wall_two_door_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_two_door_quantity}
                      placeholder="0.00"
                      {...register('wall_two_door_quantity')}
                      className={`input-class ${errors.wall_two_door_quantity ? 'border-red-500' : ''}`}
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
                      <select
                        id="wall_two_door_type"
                        defaultValue={data?.data.wall_two_door_type}
                        {...register('wall_two_door_type')}
                        className="select-class">
                        <option disabled value="">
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
                      {errors.wall_two_door_type?.message && <ErrorMessage error={errors.wall_two_door_type.message} />}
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_two_door_height}
                      placeholder="0.00"
                      {...register('wall_two_door_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_two_door_height_units"
                        defaultValue={data?.data.wall_two_door_height_units}
                        {...register('wall_two_door_height_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                  {errors.wall_two_door_height?.message && <ErrorMessage error={errors.wall_two_door_height.message} />}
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_two_door_width}
                      placeholder="0.00"
                      {...register('wall_two_door_width')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_two_door_width_units"
                        defaultValue={data?.data.wall_two_door_width_units}
                        {...register('wall_two_door_width_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                <div className="sm:col-span-3">
                  <QuotationLabel text="Cantilever Length (m)" name="wall_two_cantilever" required />
                  <div className="mt-2 flex flex-row">
                    <p className=" mr-2">0.1</p>
                    <input
                      id="wall_two_cantilever"
                      type="range"
                      min={0.0}
                      step={0.1}
                      max={4.5}
                      defaultValue={data?.data.wall_two_cantilever}
                      placeholder="0.00"
                      {...register('wall_two_cantilever')}
                      className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                    />
                    <p className=" ml-2">4.5</p>
                  </div>

                  <p>Selected length: {wallTwoCantileverValue}</p>

                  {errors.wall_two_cantilever?.message && <ErrorMessage error={errors.wall_two_cantilever.message} />}
                </div>

                <Title text="Wall/Elevation Three Details" />
                <div className="sm:col-span-3">
                  <label htmlFor="wall_three_material" className="block text-sm font-semibold leading-6 text-gray-900">
                    Wall Material
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select id="wall_three_material" {...register('wall_three_material')} className="select-class">
                        <option disabled value="" defaultValue="">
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

                {wallThreeMaterialValue === 'Pre-Cast Concrete Panels' && (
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

                <div className="sm:col-span-3">
                  <QuotationLabel text="Wall Height" name="wall_three_height" required />
                  <div className="mt-2 flex flex-row">
                    <input
                      id="wall_three_height"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0.0}
                      max={data?.data.building_height}
                      defaultValue={data?.data.wall_three_height}
                      placeholder="0.00"
                      {...register('wall_three_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_three_height_units"
                        defaultValue={data?.data.wall_three_height_units}
                        {...register('wall_three_height_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_three_length}
                      placeholder="0.00"
                      {...register('wall_three_length')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_three_length_units"
                        {...register('wall_three_length_units')}
                        defaultValue={data?.data.wall_three_length_units}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                    htmlFor="wall_three_cladding_type"
                    className="block text-sm font-semibold leading-6 text-gray-900">
                    Cladding Material
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        defaultValue={data?.data.wall_three_cladding_type}
                        id="wall_three_cladding_type"
                        {...register('wall_three_cladding_type')}
                        className="select-class">
                        <option disabled value="">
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
                        defaultValue={data?.data.wall_three_cladding_colour}
                        {...register('wall_three_cladding_colour')}
                        className="select-class">
                        <option disabled value="">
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_three_cladding_width" text="Cladding Width (m)" />
                  <div className="mt-2">
                    <input
                      id="wall_three_cladding_width"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step="any"
                      defaultValue={data?.data.wall_three_cladding_width}
                      min={0}
                      placeholder="0"
                      {...register('wall_three_cladding_width')}
                      className={`form-class ${errors.wall_three_cladding_width ? 'border-red-500' : ''}`}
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
                      defaultValue={data?.data.wall_three_cladding_height}
                      min={0}
                      placeholder="0"
                      {...register('wall_three_cladding_height')}
                      className={`form-class ${errors.wall_three_cladding_height ? 'border-red-500' : ''}`}
                    />
                    {errors.wall_three_cladding_height?.message && (
                      <ErrorMessage error={errors.wall_three_cladding_height.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_three_door_quantity" text="Door Quantity" required />
                  <div className="mt-2">
                    <input
                      id="wall_three_door_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_three_door_quantity}
                      placeholder="0.00"
                      {...register('wall_three_door_quantity')}
                      className={`input-class ${errors.wall_three_door_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.wall_three_door_quantity?.message && (
                      <ErrorMessage error={errors.wall_three_door_quantity.message} />
                    )}
                  </div>
                </div>
                <div className="sm:col-span-3">
                  <label htmlFor="wall_three_door_type" className="block text-sm font-semibold leading-6 text-gray-900">
                    Door Type
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="wall_three_door_type"
                        defaultValue={data?.data.wall_three_door_type}
                        {...register('wall_three_door_type')}
                        className="select-class">
                        <option disabled value="">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_three_door_height}
                      placeholder="0.00"
                      {...register('wall_three_door_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_three_door_height_units"
                        defaultValue={data?.data.wall_three_door_height_units}
                        {...register('wall_three_door_height_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_three_door_width}
                      placeholder="0.00"
                      {...register('wall_three_door_width')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_three_door_width_units"
                        defaultValue={data?.data.wall_three_door_width_units}
                        {...register('wall_three_door_width_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                <div className="sm:col-span-3">
                  <QuotationLabel text="Cantilever Length (m)" name="wall_three_cantilever" required />
                  <div className="mt-2 flex flex-row">
                    <p className=" mr-2">0.1</p>
                    <input
                      id="wall_three_cantilever"
                      defaultValue={data?.data.wall_three_cantilever}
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

                <Title text="Wall/Elevation Four Details" />

                <div className="sm:col-span-3">
                  <label htmlFor="wall_four_material" className="block text-sm font-semibold leading-6 text-gray-900">
                    Wall Material
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select id="wall_four_material" {...register('wall_four_material')} className="select-class">
                        <option disabled value="" defaultValue="">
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
                      {errors.wall_four_material?.message && <ErrorMessage error={errors.wall_four_material.message} />}
                    </div>
                  </div>
                </div>

                {wallFourMaterialValue === 'Pre-Cast Concrete Panels' && (
                  <div className="sm:col-span-3">
                    <QuotationLabel text="Wall Thickness" name="wall_four_thickness" required />

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select id="wall_four_thickness" {...register('wall_four_thickness')} className="select-class">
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

                <div className="sm:col-span-3">
                  <QuotationLabel text="Wall Height" name="wall_four_height" required />
                  <div className="mt-2 flex flex-row">
                    <input
                      id="wall_four_height"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0.0}
                      max={data?.data.building_height}
                      defaultValue={data?.data.wall_four_height}
                      placeholder="0.00"
                      {...register('wall_four_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_four_height_units"
                        defaultValue={data?.data.wall_four_height_units}
                        {...register('wall_four_height_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_four_length}
                      placeholder="0.00"
                      {...register('wall_four_length')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_four_length_units"
                        defaultValue={data?.data.wall_four_length_units}
                        {...register('wall_four_length_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                        defaultValue={data?.data.wall_four_cladding_type}
                        className="select-class">
                        <option disabled value="">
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
                        defaultValue={data?.data.wall_four_cladding_colour}
                        className="select-class">
                        <option disabled value="">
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_four_cladding_width" text="Cladding Width (m)" />
                  <div className="mt-2">
                    <input
                      id="wall_four_cladding_width"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step="any"
                      defaultValue={data?.data.wall_four_cladding_width}
                      min={0}
                      placeholder="0"
                      {...register('wall_four_cladding_width')}
                      className={`form-class ${errors.wall_four_cladding_width ? 'border-red-500' : ''}`}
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
                      defaultValue={data?.data.wall_four_cladding_height}
                      min={0}
                      placeholder="0"
                      {...register('wall_four_cladding_height')}
                      className={`form-class ${errors.wall_four_cladding_height ? 'border-red-500' : ''}`}
                    />
                    {errors.wall_four_cladding_height?.message && (
                      <ErrorMessage error={errors.wall_four_cladding_height.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="wall_four_door_quantity" text="Door Quantity" required />
                  <div className="mt-2">
                    <input
                      id="wall_four_door_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_four_door_quantity}
                      placeholder="0.00"
                      {...register('wall_four_door_quantity')}
                      className={`input-class ${errors.wall_four_door_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.wall_four_door_quantity?.message && (
                      <ErrorMessage error={errors.wall_four_door_quantity.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label htmlFor="wall_four_door_type" className="block text-sm font-semibold leading-6 text-gray-900">
                    Door Type
                  </label>

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="wall_four_door_type"
                        defaultValue={data?.data.wall_four_door_type}
                        {...register('wall_four_door_type')}
                        className="select-class">
                        <option disabled value="">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_four_door_height}
                      placeholder="0.00"
                      {...register('wall_four_door_height')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_four_door_height_units"
                        defaultValue={data?.data.wall_four_door_height_units}
                        {...register('wall_four_door_height_units')}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                      step={'any'}
                      min={0.0}
                      defaultValue={data?.data.wall_four_door_width}
                      placeholder="0.00"
                      {...register('wall_four_door_width')}
                      className=" w-3/4 appearance-none rounded-l border border-r-0 border-gray-300  px-3 py-2 leading-tight text-gray-700 outline-none focus:bg-white"
                    />

                    <div className="relative z-20 w-1/4">
                      <select
                        id="wall_four_door_width_units"
                        {...register('wall_four_door_width_units')}
                        defaultValue={data?.data.wall_four_door_width_units}
                        className=" relative z-20 h-full w-full appearance-none rounded-r border border-gray-300 bg-transparent px-3 text-gray-900 outline-none">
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
                  {errors.wall_four_door_width?.message && <ErrorMessage error={errors.wall_four_door_width.message} />}
                  {errors.wall_four_door_width_units?.message && (
                    <ErrorMessage error={errors.wall_four_door_width_units?.message} />
                  )}
                </div>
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
                      defaultValue={data?.data.wall_four_cantilever}
                      placeholder="0.00"
                      {...register('wall_four_cantilever')}
                      className="mt-2 h-2 w-full cursor-pointer appearance-none rounded bg-gray-600"
                    />
                    <p className=" ml-2">4.5</p>
                  </div>

                  <p>Selected length: {wallFourCantileverValue}</p>

                  {errors.wall_four_cantilever?.message && <ErrorMessage error={errors.wall_four_cantilever.message} />}
                </div>
              </div>

              <LoadingButton text="Save" loading={loading} />
            </form>
          </div>
        </div>
      </div>
    </DefaultLayout>
  );
};

export default EditQuotation;

export const Title = ({ text }: { text: string }) => {
  return (
    <div className=" sm:col-span-6">
      <h2 className="text-base font-bold text-sky-700">{text}</h2>
    </div>
  );
};

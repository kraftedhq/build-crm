import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { useParams } from 'react-router-dom';
import { z } from 'zod';

import { useEffect, useState, WheelEvent } from 'react';
import Breadcrumb from '../../components/Breadcrumb';
import { LoadingButton } from '../../components/Buttons';
import { ErrorMessage } from '../../components/ErrorMessage';
import { QuotationLabel } from '../../components/Forms';
import { Loader } from '../../components/Loaders/TableLoader';
import { notifyError, notifySuccess } from '../../components/toasts';
import { usePrice } from '../../context/PriceContext';
import useGetRequest from '../../hooks/useGetRequest';
import usePatchRequest from '../../hooks/usePatchRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import {
  basePlateType,
  claddingMaterials,
  cleaderRailType,
  eavesBeam,
  gutterringTypes,
  ridgeTypes,
  roofShapes,
  sideRailColdRolledSteelTypes,
  sideRailMaterials,
  sideRailTimberTypes
} from '../../types';
import { MiscellanousBuildingDetails } from '../../types/schemas';
import { Title } from './EditQuotation';

type Inputs = z.infer<typeof MiscellanousBuildingDetails>;

const EditBuildingMaterialDetails = () => {
  const { number } = useParams();
  const { data: quotationData, isLoading, isError } = useGetRequest(`quotations/${number}`, `quotations-${number}`);
  const [loading, setLoading] = useState(false);
  const { price, setPrice } = usePrice();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm<Inputs>({
    defaultValues: {
      rafters_steel_column_quantity: quotationData?.data.rafters_steel_column_quantity,
      legs_steel_column_quantity: quotationData?.data.legs_steel_column_quantity,
      gable_post_length: quotationData?.data.gable_post_length,
      wind_bracing_roof_quantity: quotationData?.data.wind_bracing_roof_quantity,
      wind_bracing_sides_quantity: quotationData?.data.wind_bracing_sides_quantity,
      eaves_beam_steel_column_type: quotationData?.data.eaves_beam_steel_column_type,
      total_eaves_beam_quantity: quotationData?.data.eaves_beam_steel_column_qbase_plate_quantityuantity,
      stiffeners_quantity: quotationData?.data.stiffeners_quantity,
      ridge_type: quotationData?.data.ridge_type,
      roof_mono_pitch_degrees: quotationData?.data.roof_mono_pitch_degrees,
      roof_cladding_quantity: quotationData?.data.roof_cladding_quantity,
      guttering_type: quotationData?.data.guttering_type,
      guttering_brackets_quantity: quotationData?.data.guttering_brackets_quantity,
      guttering_downpipe_quantity: quotationData?.data.guttering_downpipe_quantity,
      cladding_material: quotationData?.data.cladding_material,
      cladding_dimensions: quotationData?.data.cladding_dimensions,
      cladding_quantity: quotationData?.data.cladding_quantity,
      sliding_door_tracks_quantity: quotationData?.data.sliding_door_tracks_quantity,
      sliding_door_wheels_quantity: quotationData?.data.sliding_door_wheels_quantity,
      sliding_door_floor_guides_quantity: quotationData?.data.sliding_door_floor_guides_quantity,
      base_plate_type: quotationData?.data.base_plate_type,
      base_plate_quantity: quotationData?.data.base_plate_quantity,
      cleat_plate_quantity: quotationData?.data.cleat_plate_quantity,
      purlin_system: quotationData?.data.purlin_system,
      end_plate_quantity: quotationData?.data.end_plate_quantity,
      side_rails_quantity: quotationData?.data.side_rails_quantity,
      cleader_rail_type: quotationData?.data.cleader_rail_type,
      cleader_rail_quantity: quotationData?.data.cleader_rail_quantity,
      rafter_restraints_quantity: quotationData?.data.rafter_restraints_quantity,
      channel_quantity: quotationData?.data.channel_quantity,
      machinery_required: quotationData?.data.machinery_required,
      job_length: quotationData?.data.job_length,
      miscellaneous_job_quantity: quotationData?.data.miscellaneous_job_quantity,
      cladding_fixings_quantity: quotationData?.data.cladding_fixings_quantity,
      delivery_cost: quotationData?.data.delivery_cost,
      netting_quantity: quotationData?.data.netting_quantity,
      mark_up_percentage: quotationData?.data.mark_up_percentage,
      roof_cladding_material: quotationData?.data.roof_cladding_material,
      roof_shape: quotationData?.data.roof_shape,
      eaves_beam_cleat_plates_quantity: quotationData?.data.eaves_beam_cleat_plates_quantity,
      purlin_cleat_plates_quantity: quotationData?.data.purlin_cleat_plates_quantity,
      side_rails_type: quotationData?.data.side_rails_type,
      side_rails_material: quotationData?.data.side_rails_material,
      side_rails_spacing: quotationData?.data.side_rails_spacing,
      guttering_quantity: quotationData?.data.guttering_quantity,
      column_restraints_quantity: quotationData?.data.column_restraints_quantity,
      quotation_total: price
    },
    resolver: zodResolver(MiscellanousBuildingDetails)
  });

  const queryClient = useQueryClient();
  const { mutateAsync } = usePatchRequest({
    url: `quotations/${number}`,
    queryKey: `quotations-${number}`
  });

  const sideRailsMaterialValue = watch('side_rails_material');

  const onSubmit = async (data: any) => {
    setLoading(true);

    try {
      if (data.mark_up_percentage < 0) {
        notifyError('Mark up percentage can not be a negative value');
        return;
      } else if (data.mark_up_percentage > 100) {
        notifyError('Mark up percentage can not be greater than 100');
        return;
      }

      if (data.mark_up_percentage) {
        data.quotation_total = data.quotation_total * (1 + data.mark_up_percentage / 100);
      } else {
        data.quotation_total = data.quotation_total;
      }

      await mutateAsync(data);

      notifySuccess('Quotation updated successfully');
      reset();
    } catch (error: any) {
      notifyError(error.message);
    } finally {
      setPrice(Math.round(data.quotation_total));
      queryClient.invalidateQueries({ queryKey: ['quotations'] });
      queryClient.invalidateQueries({ queryKey: [`quotations-${number}`] });
      setLoading(false);
    }
  };

  useEffect(() => {
    setValue('quotation_total', price);
  }, [price]);

  return (
    <DefaultLayout>
      <Breadcrumb pageName="Edit Building Details" primary={false} />

      <div className="max-w-full overflow-x-auto">
        {isLoading && <Loader />}
        {isError && <p>An error ocurred</p>}
        {quotationData?.data === null && <p>No data</p>}

        <div className="z-0 bg-white pb-2.5 text-black  sm:px-7.5 xl:pb-1">
          <div className=" flex w-full flex-col lg:w-8/12">
            <form onSubmit={handleSubmit(onSubmit)} className=" mb-10">
              <div className="mb-4 mt-10 grid grid-cols-1 gap-x-6 gap-y-8 sm:grid-cols-6">
                <Title text="Rafters - Steel Column" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="rafters_steel_column_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="rafters_steel_column_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.rafters_steel_column_quantity}
                      placeholder="0"
                      step="any"
                      {...register('rafters_steel_column_quantity')}
                      className={`form-class ${errors.rafters_steel_column_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.rafters_steel_column_quantity?.message && (
                      <ErrorMessage error={errors.rafters_steel_column_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Legs - Steel Column" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="legs_steel_column_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="legs_steel_column_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.legs_steel_column_quantity}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('legs_steel_column_quantity')}
                      className={`form-class ${errors.legs_steel_column_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.legs_steel_column_quantity?.message && (
                      <ErrorMessage error={errors.legs_steel_column_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Gable Post- Steel Column" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="gable_post_length" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="gable_post_length"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.gable_post_length}
                      step="any"
                      {...register('gable_post_length')}
                      className={`form-class ${errors.gable_post_length ? 'border-red-500' : ''}`}
                    />
                    {errors.gable_post_length?.message && <ErrorMessage error={errors.gable_post_length.message} />}
                  </div>
                </div>

                <Title text="Wind Bracing (roof)" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="wind_bracing_roof_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="wind_bracing_roof_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.wind_bracing_roof_quantity}
                      step="any"
                      {...register('wind_bracing_roof_quantity')}
                      className={`form-class ${errors.wind_bracing_roof_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.wind_bracing_roof_quantity?.message && (
                      <ErrorMessage error={errors.wind_bracing_roof_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Wind Bracing (sides)" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="wind_bracing_sides_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="wind_bracing_sides_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.wind_bracing_sides_quantity}
                      step="any"
                      {...register('wind_bracing_sides_quantity')}
                      className={`form-class ${errors.wind_bracing_sides_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.wind_bracing_sides_quantity?.message && (
                      <ErrorMessage error={errors.wind_bracing_sides_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Eaves Beam" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="eaves_beam_steel_column_type" text="Type" />
                  <div className="mt-2">
                    <div className="relative ">
                      <select
                        defaultValue={quotationData?.data.eaves_beam_steel_column_type}
                        id="eaves_beam_steel_column_type"
                        {...register('eaves_beam_steel_column_type')}
                        className={`select-class ${errors.eaves_beam_steel_column_type ? 'border-red-500' : ''}`}>
                        <option disabled value={quotationData?.data.eaves_beam_steel_column_type} selected>
                          {quotationData?.data.eaves_beam_steel_column_type}
                        </option>
                        {eavesBeam.map((option: any) => (
                          <option key={option.label} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className="h-4" />
                      </span>
                      {errors.eaves_beam_steel_column_type?.message && (
                        <ErrorMessage error={errors.eaves_beam_steel_column_type.message} />
                      )}
                    </div>
                  </div>
                </div>

                <Title text="Purlin System" />
                <div className="sm:col-span-3">
                  <QuotationLabel text="Purlin Type" name="purlin_system" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="purlin_system"
                        defaultValue={quotationData?.data.purlin_system}
                        {...register('purlin_system')}
                        className="select-class">
                        <option disabled value={quotationData?.data.purlin_system} selected>
                          {quotationData?.data.purlin_system}
                        </option>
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="total_eaves_beam_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="total_eaves_beam_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.total_eaves_beam_quantity}
                      step="any"
                      {...register('total_eaves_beam_quantity')}
                      className={`form-class ${errors.total_eaves_beam_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.total_eaves_beam_quantity?.message && (
                      <ErrorMessage error={errors.total_eaves_beam_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Stiffeners - Heavy Section" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="stiffeners_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="stiffeners_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.stiffeners_quantity}
                      step="any"
                      {...register('stiffeners_quantity')}
                      className={`form-class ${errors.stiffeners_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.stiffeners_quantity?.message && <ErrorMessage error={errors.stiffeners_quantity.message} />}
                  </div>
                </div>

                <Title text="Roof" />
                <div className="sm:col-span-3">
                  <QuotationLabel name="roof_shape" text="Roof Shape" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="roof_shape"
                        defaultValue={quotationData?.data.roof_shape}
                        {...register('roof_shape')}
                        className="select-class">
                        <option disabled value={quotationData?.data.roof_shape} selected>
                          {quotationData?.data.roof_shape}
                        </option>
                        {roofShapes.map((ridge, index) => (
                          <option key={index} value={ridge}>
                            {ridge}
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="roof_mono_pitch_degrees" text="Degree of slope ( ° )" />
                  <div className="mt-2">
                    <input
                      defaultValue={quotationData?.data.roof_mono_pitch_degrees}
                      id="roof_mono_pitch_degrees"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      step="any"
                      min={0}
                      placeholder="0"
                      {...register('roof_mono_pitch_degrees')}
                      className={`form-class ${errors.roof_mono_pitch_degrees ? 'border-red-500' : ''}`}
                    />
                    {errors.roof_mono_pitch_degrees?.message && (
                      <ErrorMessage error={errors.roof_mono_pitch_degrees.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="ridge_type" text="Roof Ridge Type" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="ridge_type"
                        defaultValue={quotationData?.data.ridge_type}
                        {...register('ridge_type')}
                        className="select-class">
                        <option disabled value={quotationData?.data.ridge_type} selected>
                          {quotationData?.data.ridge_type}
                        </option>
                        {ridgeTypes.map((ridge, index) => (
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
                  <QuotationLabel text="Roof Cladding Material" name="roof_cladding_material" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="roof_cladding_material"
                        defaultValue={quotationData?.data.roof_cladding_material}
                        {...register('roof_cladding_material')}
                        className="select-class">
                        <option disabled value={quotationData?.data.roof_cladding_material} selected>
                          {quotationData?.data.roof_cladding_material}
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
                  <QuotationLabel name="roof_cladding_quantity" text="Roof Cladding Material Quantity" />
                  <div className="mt-2">
                    <input
                      id="roof_cladding_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.roof_cladding_quantity}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('roof_cladding_quantity')}
                      className={`form-class ${errors.roof_cladding_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.roof_cladding_quantity?.message && (
                      <ErrorMessage error={errors.roof_cladding_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Base Plate" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="base_plate_type" text="Type" />
                  <div className="mt-2">
                    <div className="relative ">
                      <select
                        id="base_plate_type"
                        {...register('base_plate_type')}
                        defaultValue={quotationData?.data.base_plate_type}
                        className={`select-class ${errors.base_plate_type ? 'border-red-500' : ''}`}>
                        <option disabled value="" selected>
                          {quotationData?.data.base_plate_type}
                        </option>
                        {basePlateType.map((type, index) => (
                          <option key={index} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className="h-4" />
                      </span>
                      {errors.base_plate_type?.message && <ErrorMessage error={errors.base_plate_type.message} />}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="base_plate_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="base_plate_quantity"
                      defaultValue={quotationData?.data.base_plate_quantity}
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('base_plate_quantity')}
                      className={`form-class ${errors.base_plate_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.base_plate_quantity?.message && <ErrorMessage error={errors.base_plate_quantity.message} />}
                  </div>
                </div>

                <Title text="Cleat Plates" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="cleat_plate_quantity" text="Cleat Plates Quantity" />
                  <div className="mt-2">
                    <input
                      id="cleat_plate_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      defaultValue={quotationData?.data.cleat_plate_quantity}
                      {...register('cleat_plate_quantity')}
                      className={`form-class ${errors.cleat_plate_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.cleat_plate_quantity?.message && (
                      <ErrorMessage error={errors.cleat_plate_quantity.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="eaves_beam_cleat_plates_quantity" text="Eaves Beam Cleat Plates Quantity" />
                  <div className="mt-2">
                    <input
                      id="eaves_beam_cleat_plates_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      defaultValue={quotationData?.data.eaves_beam_cleat_plates_quantity}
                      {...register('eaves_beam_cleat_plates_quantity')}
                      className={`form-class ${errors.eaves_beam_cleat_plates_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.eaves_beam_cleat_plates_quantity?.message && (
                      <ErrorMessage error={errors.eaves_beam_cleat_plates_quantity.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="purlin_cleat_plates_quantity" text="Purlin Cleat Plates Quantity" />
                  <div className="mt-2">
                    <input
                      id="purlin_cleat_plates_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      defaultValue={quotationData?.data.purlin_cleat_plates_quantity}
                      {...register('purlin_cleat_plates_quantity')}
                      className={`form-class ${errors.purlin_cleat_plates_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.purlin_cleat_plates_quantity?.message && (
                      <ErrorMessage error={errors.purlin_cleat_plates_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="End Plates" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="end_plate_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="end_plate_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.end_plate_quantity}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('end_plate_quantity')}
                      className={`form-class ${errors.end_plate_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.end_plate_quantity?.message && <ErrorMessage error={errors.end_plate_quantity.message} />}
                  </div>
                </div>

                <Title text="Side Rails" />
                <div className="sm:col-span-3">
                  <QuotationLabel text="Material" name="side_rails_material" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="side_rails_material"
                        defaultValue={quotationData?.data.side_rails_material}
                        {...register('side_rails_material')}
                        className="select-class">
                        <option disabled value="" selected>
                          {quotationData?.data.side_rails_material}
                        </option>
                        {sideRailMaterials.map((type, index) => (
                          <option key={index} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className=" h-4" />
                      </span>
                      {errors.side_rails_material?.message && (
                        <ErrorMessage error={errors.side_rails_material.message} />
                      )}
                    </div>
                  </div>
                </div>

                {sideRailsMaterialValue === 'Timber' ? (
                  <div className="sm:col-span-3">
                    <QuotationLabel text="Type" name="side_rails_type" />

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select
                          id="side_rails_type"
                          defaultValue={quotationData?.data.side_rails_type}
                          {...register('side_rails_type')}
                          className="select-class">
                          <option disabled value="" selected>
                            {quotationData?.data.side_rails_type || 'Select'}
                          </option>
                          {sideRailTimberTypes.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.side_rails_type?.message && <ErrorMessage error={errors.side_rails_type.message} />}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="sm:col-span-3">
                    <QuotationLabel text="Type" name="side_rails_type" />

                    <div className="mt-2">
                      <div className="relative z-20">
                        <select
                          id="side_rails_type"
                          defaultValue={quotationData?.data.side_rails_type}
                          {...register('side_rails_type')}
                          className="select-class">
                          <option disabled value="" selected>
                            {quotationData?.data.side_rails_type || 'Select'}
                          </option>
                          {sideRailColdRolledSteelTypes.map((type, index) => (
                            <option key={index} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                        <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                          <ChevronDownIcon className=" h-4" />
                        </span>
                        {errors.side_rails_type?.message && <ErrorMessage error={errors.side_rails_type.message} />}
                      </div>
                    </div>
                  </div>
                )}

                <div className="sm:col-span-3">
                  <QuotationLabel name="side_rails_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="side_rails_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.side_rails_quantity}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('side_rails_quantity')}
                      className={`form-class ${errors.side_rails_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.side_rails_quantity?.message && <ErrorMessage error={errors.side_rails_quantity.message} />}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="side_rails_spacing" text="Spacing (m)" />
                  <div className="mt-2">
                    <input
                      id="side_rails_spacing"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.side_rails_spacing}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('side_rails_spacing')}
                      className={`form-class ${errors.side_rails_spacing ? 'border-red-500' : ''}`}
                    />
                    {errors.side_rails_spacing?.message && <ErrorMessage error={errors.side_rails_spacing.message} />}
                  </div>
                </div>

                <Title text="Guttering" />
                <div className="sm:col-span-3">
                  <QuotationLabel text="Guttering Type" name="guttering_type" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select
                        id="guttering_type"
                        defaultValue={quotationData?.data.guttering_type}
                        {...register('guttering_type')}
                        className="select-class">
                        <option disabled value={quotationData?.data.guttering_type} selected>
                          {quotationData?.data.guttering_type || 'Select'}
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

                <div className="sm:col-span-3">
                  <QuotationLabel name="guttering_quantity" text="Quantity (m)" />
                  <div className="mt-2">
                    <input
                      id="guttering_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.guttering_quantity}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('guttering_quantity')}
                      className={`form-class ${errors.guttering_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.guttering_quantity?.message && <ErrorMessage error={errors.guttering_quantity.message} />}
                  </div>
                </div>

                <Title text="Guttering Brackets" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="guttering_brackets_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="guttering_brackets_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.guttering_brackets_quantity}
                      step="any"
                      {...register('guttering_brackets_quantity')}
                      className={`form-class ${errors.guttering_brackets_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.guttering_brackets_quantity?.message && (
                      <ErrorMessage error={errors.guttering_brackets_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Guttering Downpipe" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="guttering_downpipe_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      defaultValue={quotationData?.data.guttering_downpipe_quantity}
                      id="guttering_downpipe_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('guttering_downpipe_quantity')}
                      className={`form-class ${errors.guttering_downpipe_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.guttering_downpipe_quantity?.message && (
                      <ErrorMessage error={errors.guttering_downpipe_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Exterior Cladding" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="cladding_material" text="Type" />
                  <div className="mt-2">
                    <div className="relative ">
                      <select
                        id="cladding_material"
                        {...register('cladding_material')}
                        defaultValue={quotationData?.data.cladding_material}
                        className={`select-class ${errors.cladding_material ? 'border-red-500' : ''}`}>
                        <option disabled value={quotationData?.data.cladding_material}>
                          {quotationData?.data.cladding_material || 'Select'}
                        </option>
                        {claddingMaterials.map((type, index) => (
                          <option key={index} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className="h-4" />
                      </span>
                      {errors.cladding_material?.message && <ErrorMessage error={errors.cladding_material.message} />}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="cladding_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="cladding_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      defaultValue={quotationData?.data.cladding_quantity}
                      {...register('cladding_quantity')}
                      className={`form-class ${errors.cladding_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.cladding_quantity?.message && <ErrorMessage error={errors.cladding_quantity.message} />}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="cladding_dimensions" text="Dimensions (LxW)m" />
                  <div className="mt-2">
                    <input
                      defaultValue={quotationData?.data.cladding_dimensions}
                      id="cladding_dimensions"
                      type="text"
                      {...register('cladding_dimensions')}
                      className={`form-class ${errors.cladding_dimensions ? 'border-red-500' : ''}`}
                    />
                    {errors.cladding_dimensions?.message && <ErrorMessage error={errors.cladding_dimensions.message} />}
                  </div>
                </div>

                <Title text="Doors" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="sliding_door_tracks_quantity" text="Sliding Door Tracks" />
                  <div className="mt-2">
                    <input
                      defaultValue={quotationData?.data.sliding_door_tracks_quantity}
                      id="sliding_door_tracks_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      placeholder="0"
                      step="any"
                      {...register('sliding_door_tracks_quantity')}
                      className={`form-class ${errors.sliding_door_tracks_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.sliding_door_tracks_quantity?.message && (
                      <ErrorMessage error={errors.sliding_door_tracks_quantity.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="sliding_door_wheels_quantity" text="Sliding Door Wheel Sets Quantity" />
                  <div className="mt-2">
                    <input
                      defaultValue={quotationData?.data.sliding_door_wheels_quantity}
                      id="sliding_door_wheels_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      placeholder="0"
                      step="any"
                      {...register('sliding_door_wheels_quantity')}
                      className={`form-class ${errors.sliding_door_wheels_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.sliding_door_wheels_quantity?.message && (
                      <ErrorMessage error={errors.sliding_door_wheels_quantity.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="sliding_door_floor_guides_quantity" text="Sliding door floor guides quantity" />
                  <div className="mt-2">
                    <input
                      defaultValue={quotationData?.data.sliding_door_floor_guides_quantity}
                      id="sliding_door_floor_guides_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('sliding_door_floor_guides_quantity')}
                      className={`form-class ${errors.sliding_door_floor_guides_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.sliding_door_floor_guides_quantity?.message && (
                      <ErrorMessage error={errors.sliding_door_floor_guides_quantity.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="channel_quantity" text="Door Channel Quantity" />
                  <div className="mt-2">
                    <input
                      id="channel_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.channel_quantity}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('channel_quantity')}
                      className={`form-class ${errors.channel_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.channel_quantity?.message && <ErrorMessage error={errors.channel_quantity.message} />}
                  </div>
                </div>

                <Title text="Cleader Rails" />

                <div className="sm:col-span-3">
                  <QuotationLabel text="Type" name="cleader_rail_type" />

                  <div className="mt-2">
                    <div className="relative z-20">
                      <select id="cleader_rail_type" {...register('cleader_rail_type')} className="select-class">
                        <option disabled value={quotationData?.data.cleader_rail_type} selected>
                          {quotationData?.data.cleader_rail_type}
                        </option>
                        {cleaderRailType.map((type, index) => (
                          <option key={index} value={type}>
                            {type}
                          </option>
                        ))}
                      </select>
                      <span className="absolute right-4 top-1/2 z-10 -translate-y-1/2">
                        <ChevronDownIcon className=" h-4" />
                      </span>
                      {errors.cleader_rail_type?.message && <ErrorMessage error={errors.cleader_rail_type.message} />}
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="cleader_rail_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="cleader_rail_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.cleader_rail_quantity}
                      step="any"
                      {...register('cleader_rail_quantity')}
                      className={`form-class ${errors.cleader_rail_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.cleader_rail_quantity?.message && (
                      <ErrorMessage error={errors.cleader_rail_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Rafter Restraints" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="rafter_restraints_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="rafter_restraints_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      defaultValue={quotationData?.data.rafter_restraints_quantity}
                      {...register('rafter_restraints_quantity')}
                      className={`form-class ${errors.rafter_restraints_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.rafter_restraints_quantity?.message && (
                      <ErrorMessage error={errors.rafter_restraints_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Column Restraints" />

                <div className="sm:col-span-3">
                  <QuotationLabel name="column_restraints_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="column_restraints_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      step="any"
                      defaultValue={quotationData?.data.column_restraints_quantity}
                      {...register('column_restraints_quantity')}
                      className={`form-class ${errors.column_restraints_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.column_restraints_quantity?.message && (
                      <ErrorMessage error={errors.column_restraints_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Cladding Fixings" />
                <div className="sm:col-span-3">
                  <QuotationLabel name="cladding_fixings_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="cladding_fixings_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.cladding_fixings_quantity}
                      placeholder="0"
                      step="any"
                      {...register('cladding_fixings_quantity')}
                      className={`form-class ${errors.cladding_fixings_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.cladding_fixings_quantity?.message && (
                      <ErrorMessage error={errors.cladding_fixings_quantity.message} />
                    )}
                  </div>
                </div>

                <Title text="Plant and Machinery" />
                <div className="sm:col-span-3">
                  <QuotationLabel name="machinery_required" text="Machinery required" />
                  <div className="mt-2">
                    <input
                      id="machinery_required"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.machinery_required}
                      step="any"
                      {...register('machinery_required')}
                      className={`form-class ${errors.machinery_required ? 'border-red-500' : ''}`}
                    />
                    {errors.machinery_required?.message && <ErrorMessage error={errors.machinery_required.message} />}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="job_length" text="Job Length (in weeks)" />
                  <div className="mt-2">
                    <input
                      id="job_length"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.job_length}
                      step="any"
                      {...register('job_length')}
                      className={`form-class ${errors.job_length ? 'border-red-500' : ''}`}
                    />
                    {errors.job_length?.message && <ErrorMessage error={errors.job_length.message} />}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="miscellaneous_job_quantity" text="Number of Miscellaneous Jobs " />
                  <div className="mt-2">
                    <input
                      id="miscellaneous_job_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      min={0}
                      placeholder="0"
                      defaultValue={quotationData?.data.miscellaneous_job_quantity}
                      step="any"
                      {...register('miscellaneous_job_quantity')}
                      className={`form-class ${errors.miscellaneous_job_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.miscellaneous_job_quantity?.message && (
                      <ErrorMessage error={errors.miscellaneous_job_quantity.message} />
                    )}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="delivery_cost" text="Delivery cost (£) " />
                  <div className="mt-2">
                    <input
                      id="delivery_cost"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.delivery_cost}
                      min={0}
                      placeholder="0"
                      step="any"
                      {...register('delivery_cost')}
                      className={`form-class ${errors.delivery_cost ? 'border-red-500' : ''}`}
                    />
                    {errors.delivery_cost?.message && <ErrorMessage error={errors.delivery_cost.message} />}
                  </div>
                </div>

                <Title text="Netting" />
                <div className="sm:col-span-3">
                  <QuotationLabel name="netting_quantity" text="Quantity" />
                  <div className="mt-2">
                    <input
                      id="netting_quantity"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      placeholder="0"
                      defaultValue={quotationData?.data.netting_quantity}
                      step="any"
                      {...register('netting_quantity')}
                      className={`form-class ${errors.netting_quantity ? 'border-red-500' : ''}`}
                    />
                    {errors.netting_quantity?.message && <ErrorMessage error={errors.netting_quantity.message} />}
                  </div>
                </div>

                <Title text="Final Price" />
                <div className="sm:col-span-3">
                  <QuotationLabel name="quotation_total" text="Mark Up Percentage" />
                  <div className="mt-2">
                    <input
                      id="mark_up_percentage"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      defaultValue={quotationData?.data.mark_up_percentage}
                      min={0}
                      max={100}
                      placeholder="0.00"
                      step="any"
                      {...register('mark_up_percentage')}
                      className={`form-class ${errors.mark_up_percentage ? 'border-red-500' : ''}`}
                    />
                    {errors.mark_up_percentage?.message && <ErrorMessage error={errors.mark_up_percentage.message} />}
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <QuotationLabel name="quotation_total" text="Final Price" />
                  <div className="mt-2">
                    <input
                      id="quotation_total"
                      onWheel={(e: WheelEvent<HTMLInputElement>) => e.currentTarget.blur()}
                      type="number"
                      placeholder="0.00"
                      step={'any'}
                      defaultValue={price}
                      {...register('quotation_total')}
                      className={`form-class ${errors.quotation_total ? 'border-red-500' : ''}`}
                    />
                    {errors.quotation_total?.message && <ErrorMessage error={errors.quotation_total.message} />}
                  </div>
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

export default EditBuildingMaterialDetails;

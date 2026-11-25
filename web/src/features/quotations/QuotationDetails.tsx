import { ArrowLeftIcon } from '@heroicons/react/24/outline';
import { Table, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { FC, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Loader } from '../../components/Loaders/TableLoader';

import { TableData, TableError } from '../../components/Tables';
import { usePrice } from '../../context/PriceContext';
import useGetRequest from '../../hooks/useGetRequest';
import DefaultLayout from '../../layout/DefaultLayout';
import { quotationDetailsColumns } from '../../types';
import {
  BASE_PLATE_300_MM_WIDTH_IN_METRES,
  BASE_PLATE_400_MM_WIDTH_IN_METRES,
  BASE_PLATE_WEIGHT_IN_KGS,
  COLUMN_RESTRAINTS_WEIGHT,
  DEPTH_IN_METRES,
  DOOR_DEPTH_IN_METRES,
  LITRES_PER_WEEK,
  PURLIN_CLEAT_WEIGHT,
  RAFTER_RESTRAINTS_WEIGHT,
  SQUARE_FOOT_VALUE,
  STIFFENER_WEIGHT,
  WIND_BRACING_WEIGHT
} from '../../types/constants';
import { formatNumbers } from '../../utils';

const QuotationDetails: FC = () => {
  const { number } = useParams();
  const { data: materialPriceData } = useGetRequest(`material-prices?page=1&limit=200`, '');
  const { data, isLoading, isError } = useGetRequest(`quotations/${number}`, `quotations-${number}`);
  const navigate = useNavigate();
  const { setPrice } = usePrice();

  const goBack = () => {
    navigate(-1);
  };

  const materialPrices = [
    'foundations',
    'heavy_section_steel_178x102x19',
    'heavy_section_steel_203x133x25',
    'heavy_section_steel_254x146x31',
    'heavy_section_steel_203x133x30',
    'heavy_section_steel_356x127x33',
    'heavy_section_steel_305x165x40',
    'heavy_section_steel_356x127x39',
    'heavy_section_steel_356x171x45',
    'heavy_section_steel_254x146x37',
    'heavy_section_steel_305x165x46',
    'heavy_section_steel_406x178x54',
    'heavy_section_steel_356x171x51',
    'heavy_section_steel_406x178x60',
    'heavy_section_steel_406x178x74',
    'cold_section_steel_200mmx90mm',
    'timber_225x75',
    'heavy_section_steel_60x8mm',
    'steel_chs_761x3_12m',
    'steel_chs_761x3_10m',
    'steel_chs_761x3_75m',
    'fibre_cement_natural_grey_colour',
    'fibre_cement_anthracite_grey_colour',
    'box_profile_tin',
    'box_profile_tin_with_anti_condensation',
    'composite_panel_40mm_thickness',
    'composite_panel_60mm_thickness',
    'composite_panel_80mm_thickness',
    'composite_panel_100mm_thickness',
    'composite_panel_80mm_thickness_2',
    'eaves_timber_6096_bay_timber',
    '4572m_bay_timber',
    'eavestimber6096_bay_timber_225mmx75mm',
    '4572m_bay_timber_175mmx75mm',
    'cold_steel_175x65x16mm',
    'cold_steel_200x65x16mm',
    'timber_125x75',
    'timber_150x75',
    'yorkshire_boarding',
    'double_lap_yorkshire_boarding',
    'box_profile_tin_05mm_reverse_profile',
    'composite_panel_40mm_thick',
    'composite_panel_60mm_thick',
    'composite_panel_80mm_thick',
    'composite_panel_100mm_thick',
    'composite_panel_80mm_thick_2',
    'sliding_doors',
    'sliding_door_track',
    'sliding_door_wheel_sets',
    'sliding_door_floor_guides',
    'swinging_hinge_barn_door',
    'roller_shutter_door',
    'single_personnel_security_door',
    'heavy_section_steel_300x15',
    'heavy_section_steel_150x8',
    'heavy_section_steel_12mm',
    'cold_rolled_metal_section_100x100x2mm_6m',
    'timber_75x50_42m',
    'heavy_section_steel_90x90x8',
    'heavy_section_steel_180x75x20',
    'heavy_steel_down_pipe_114mm',
    'ground_bolt_m20x300',
    'structural_bolt_m16x50',
    'structural_bolt_m12x40',
    'carriage_bolt_m10x100',
    'structural_bolt_m16x30',
    'galvanised_nails_75x3mm',
    'tex_screws_32mm',
    'tex_screws_150mm',
    'tex_screws_130mm',
    'miscellaneous_fixings_per_job',
    'guttering_170mm_high_flow',
    'guttering_200mm_storm_flow',
    'composite_panel_120mm_thickness',
    'transport_for_concrete_panel_walls',
    'edge_protecton_before_roof_installation',
    'install_saftey_netting_before_roof_installation',
    'create_fabrication_drawings',
    'concrete_prepare_and_lay',
    'erection_labour',
    'diesel_allowance',
    'delivery_to_site',
    'access_platform',
    'digger',
    'tele_handler',
    'angles',
    'steel',
    'concrete_floor',
    'reinforced_concrete_floor',
    '50_mm_stock_boarding_timber_boards',
    '100mm_thick_concrete_panel_wall',
    '150mm_thick_concrete_panel_wall',
    'gloss_finish_painted',
    'primer_painted',
    'hot_dipped_galvanised',
    'galvanising_job',
    'erection_price_per_square_foot',
    'cleader_rails'
  ].reduce((prices: any, materialName) => {
    const material = materialPriceData?.data.find(
      (material: any) => material.name_identifier.trim().toLowerCase() === materialName.toLowerCase()
    );
    prices[materialName] = material?.unit_cost || 0;
    return prices;
  }, {});

  const {
    foundations: foundationPrice,
    cold_section_steel_200mmx90mm: coldSectionSteel200mmx90mmPrice,
    guttering_200mm_storm_flow: guttering200mmPrice,
    guttering_170mm_high_flow: guttering170mmPrice,
    fibre_cement_natural_grey_colour: roofFibreCementNaturalGreyColourPrice,
    box_profile_tin: roofBoxProfileTinPrice,
    box_profile_tin_with_anti_condensation: roofBoxProfileTinWithAntiCondensationPrice,
    eaves_timber_6096_bay_timber: eavesTimber6096BayTimberPrice,
    '4572m_bay_timber': bayTimber4572mPrice,
    cold_steel_175x65x16mm: coldSteel175x65x16mmPrice,
    cold_steel_200x65x16mm: coldSteel200x65x16mmPrice,
    timber_125x75: timber125x75Price,
    timber_150x75: timber150x75Price,
    yorkshire_boarding: yorkshireBoardingPrice,
    double_lap_yorkshire_boarding: claddingDoubleLapYorkshireBoardingPrice,
    box_profile_tin_05mm_reverse_profile: claddingBoxProfileTin05mmReverseProfilePrice,
    composite_panel_40mm_thick: compositePanel40mmThickPrice,
    composite_panel_60mm_thick: claddingCompositePanel60mmThickPrice,
    composite_panel_80mm_thick: compositePanel80mmThickPrice,
    composite_panel_100mm_thick: compositePanel100mmThickPrice,
    composite_panel_120mm_thickness: compositePanel120mmThickPrice,
    sliding_doors: slidingDoorsPrice,
    sliding_door_track: slidingDoorTrackPrice,
    sliding_door_wheel_sets: slidingDoorWheelSetsPrice,
    sliding_door_floor_guides: slidingDoorFloorGuidesPrice,
    swinging_hinge_barn_door: swingingHingeBarnDoorPrice,
    roller_shutter_door: rollerShutterDoorPrice,
    single_personnel_security_door: singlePersonnelSecurityDoorPrice,
    cold_rolled_metal_section_100x100x2mm_6m: coldRolledMetalSection100x100x2mm6mPrice,
    timber_75x50_42m: timber75x5042mPrice,
    heavy_section_steel_90x90x8: heavySectionSteel90x90x8Price,
    heavy_section_steel_180x75x20: heavySectionSteel180x75x20Price,
    heavy_steel_down_pipe_114mm: heavySteelDownPipe114mmPrice,
    ground_bolt_m20x300: groundBoltM20x300Price,
    structural_bolt_m16x50: structuralBoltM16x50Price,
    structural_bolt_m12x40: structuralBoltM12x40Price,
    carriage_bolt_m10x100: carriageBoltM10x100Price,
    structural_bolt_m16x30: structuralBoltM16x30Price,
    galvanised_nails_75x3mm: galvanisedNails75x3mmPrice,
    tex_screws_32mm: texScrews32mmPrice,
    tex_screws_150mm: texScrews150mmPrice,
    tex_screws_130mm: texScrews130mmPrice,
    miscellaneous_fixings_per_job: miscellaneousFixingsPerJobPrice,
    transport_for_concrete_panel_walls: transportForConcretePanelWallsPrice,
    edge_protecton_before_roof_installation: edgeProtectionBeforeRoofInstallationPrice,
    install_saftey_netting_before_roof_installation: installSafetyNettingBeforeRoofInstallationPrice,
    create_fabrication_drawings: createFabricationDrawingsPrice,
    concrete_prepare_and_lay: concretePrepareAndLayPrice,
    erection_labour: erectionLabourPrice,
    diesel_allowance: dieselAllowancePrice,
    delivery_to_site: deliveryToSitePrice,
    access_platform: accessPlatformPrice,
    digger: diggerPrice,
    tele_handler: teleHandlerPrice,
    steel: steelPrice,
    concrete_floor: concreteFloorPrice,
    reinforced_concrete_floor: reinforcedConcreteFloorPrice,
    '50_mm_stock_boarding_timber_boards': stockBoardingPrice50mm,
    '100mm_thick_concrete_panel_wall': concretePanelWallPrice100mm,
    '150mm_thick_concrete_panel_wall': concretePanelWallPrice150mm,
    gloss_finish_painted: glossPaintedPrice,
    primer_painted: primerPaintedPrice,
    hot_dipped_galvanised: hotDippedGalvanisedPrice,
    galvanising_job: galvanisingJobPrice,
    erection_price_per_square_foot: erectionServicesPrice
  } = materialPrices;

  const gutteringPriceByType = (type: string) => {
    if (type === '170mm High Flow') {
      return guttering170mmPrice;
    } else if (type === '200mm Storm Flow') {
      return guttering200mmPrice;
    } else {
      return 0;
    }
  };

  const calculatePurlinTypePrices = (type: string) => {
    if (type === 'Timber 175mm x 75mm') {
      return bayTimber4572mPrice;
    } else if (type === 'Timber 225mm x 75mm') {
      return eavesTimber6096BayTimberPrice;
    } else {
      return 0;
    }
  };

  const calculateCladdingPrices = (type: string) => {
    if (type === 'Yorkshire Boarding') {
      return yorkshireBoardingPrice;
    } else if (type === 'Double-lap yorkshire boarding') {
      return claddingDoubleLapYorkshireBoardingPrice;
    } else if (type === 'Box Profile Tin .5mm Reverse Profile') {
      return claddingBoxProfileTin05mmReverseProfilePrice;
    } else if (type === 'Composite Panel 40mm thickness') {
      return compositePanel40mmThickPrice;
    } else if (type === 'Composite Panel 60mm Thickness') {
      return claddingCompositePanel60mmThickPrice;
    } else if (type === 'Composite Panel 80mm Thickness') {
      return compositePanel80mmThickPrice;
    } else if (type === 'Composite Panel 100mm Thickness') {
      return compositePanel100mmThickPrice;
    } else if (type === 'Composite Panel 120mm Thickness') {
      return compositePanel120mmThickPrice;
    } else {
      return 0;
    }
  };

  const calculateTotalBasePlates = (basePlateType: string): number => {
    const totalBasePlateQuantity = data?.data.base_plate_quantity || 0;

    if (basePlateType === '300 x 300mm') {
      return Math.round(totalBasePlateQuantity * BASE_PLATE_300_MM_WIDTH_IN_METRES * BASE_PLATE_WEIGHT_IN_KGS);
    } else {
      return Math.round(totalBasePlateQuantity * BASE_PLATE_400_MM_WIDTH_IN_METRES * BASE_PLATE_WEIGHT_IN_KGS);
    }
  };

  const calculateCleederRailPriceByType = (type: string) => {
    if (type === 'Timber - 75x50mm') {
      return timber75x5042mPrice;
    } else if (type === 'Cold-rolled Steel - 100x100x2mm') {
      return coldRolledMetalSection100x100x2mm6mPrice;
    } else {
      return 0;
    }
  };

  const calculateSideRailsPrice = (material: string, type: string) => {
    if (material === 'Cold-rolled Steel' && type === '175x65x1.6mm') {
      return coldSteel175x65x16mmPrice;
    } else if (material === 'Cold-rolled Steel' && type === '200x65x1.6mm') {
      return coldSteel200x65x16mmPrice;
    } else if (material === 'Timber' && type === '125x75mm') {
      return timber125x75Price;
    } else if (material === 'Timber' && type === '150x75mm') {
      return timber150x75Price;
    } else {
      return 0;
    }
  };

  const calulateRoofCladdingMaterialPrice = (type: string) => {
    if (type === 'Fibre Cement') {
      return roofFibreCementNaturalGreyColourPrice;
    } else if (type === 'Box Profile Tin') {
      return roofBoxProfileTinPrice;
    } else if (type === 'Box Profile Tin with Anti-Condensation') {
      return roofBoxProfileTinWithAntiCondensationPrice;
    } else if (type === 'Composite Panel 40mm Thickness') {
      return compositePanel40mmThickPrice;
    } else if (type === 'Composite Panel 60mm Thickness') {
      return claddingCompositePanel60mmThickPrice;
    } else if (type === 'Composite Panel 80mm Thickness') {
      return compositePanel80mmThickPrice;
    } else if (type === 'Composite Panel 100mm Thickness') {
      return compositePanel100mmThickPrice;
    } else if (type === 'Composite Panel 120mm Thickness') {
      return compositePanel120mmThickPrice;
    } else {
      return 0;
    }
  };

  const calculateEavesBeamPrice = (type: string) => {
    if (type === '225x75mm Eaves Beam - Timber') {
      return eavesTimber6096BayTimberPrice;
    } else if (type === '200mm x 90mm Flat Faced Eaves Beam') {
      return coldSectionSteel200mmx90mmPrice;
    } else {
      return 0;
    }
  };

  const calculateWallPrices = (wall_type: string) => {
    if (wall_type === '150mm thick concrete panel wall') {
      return concretePanelWallPrice150mm;
    } else if (wall_type === '100mm thick concrete panel wall') {
      return concretePanelWallPrice100mm;
    } else if (wall_type === '50mm Stock Boarding') {
      return stockBoardingPrice50mm;
    } else {
      return 0;
    }
  };

  const calculateSteelPaintingPrices = (type: string) => {
    if (type === 'Hot Dipped Galvanised') {
      return hotDippedGalvanisedPrice;
    } else if (type === 'Primer Painted') {
      return primerPaintedPrice;
    } else if (type === 'Gloss Finish Painted') {
      return glossPaintedPrice;
    } else {
      return 0;
    }
  };

  const calculateDoorPrices = (type: string) => {
    if (type === 'Sliding Doors') {
      return slidingDoorsPrice;
    } else if (type === 'Swinging Hinge Barn Door') {
      return swingingHingeBarnDoorPrice;
    } else if (type === 'Roller Shutter Doors') {
      return rollerShutterDoorPrice;
    } else if (type === 'Single Personnel Security Door') {
      return singlePersonnelSecurityDoorPrice;
    } else {
      return 0;
    }
  };

  const claddingQuantity =
    data?.data.wall_one_cladding_height * data?.data.wall_one_cladding_width +
      data?.data.wall_two_cladding_height * data?.data.wall_two_cladding_width +
      data?.data.wall_three_cladding_height * data?.data.wall_three_cladding_width +
      data?.data.wall_four_cladding_height * data?.data.wall_four_cladding_width || 0;

  const basePlateTotal = Math.trunc(calculateTotalBasePlates(data?.data.base_plate_type) * steelPrice);

  const claddingPriceTotal = calculateCladdingPrices(data?.data.cladding_material) * claddingQuantity;

  const totalElevationOneWalls = Math.round(
    data?.data.wall_one_length * data?.data.wall_one_height * calculateWallPrices(data?.data.wall_one_thickness)
  );

  const totalElevationTwoWalls = Math.round(
    data?.data.wall_two_length * data?.data.wall_two_height * calculateWallPrices(data?.data.wall_two_thickness)
  );
  const totalElevationThreeWalls = Math.round(
    data?.data.wall_three_length * data?.data.wall_three_height * calculateWallPrices(data?.data.wall_three_thickness)
  );
  const totalElevationFourWalls = Math.round(
    data?.data.wall_four_length * data?.data.wall_four_height * calculateWallPrices(data?.data.wall_four_thickness)
  );
  const wallsTotal =
    totalElevationOneWalls + totalElevationTwoWalls + totalElevationThreeWalls + totalElevationFourWalls;

  // 0.2 is the depth in metres
  const elevationOneDoorQuantity =
    data?.data.wall_one_door_quantity *
    data?.data.wall_one_door_width *
    data?.data.wall_one_door_height *
    DOOR_DEPTH_IN_METRES;
  const totalElevationOneDoors = Math.round(
    elevationOneDoorQuantity * calculateDoorPrices(data?.data.wall_one_door_type)
  );
  const elevationTwoDoorQuantity =
    data?.data.wall_two_door_quantity *
    data?.data.wall_two_door_width *
    data?.data.wall_two_door_height *
    DOOR_DEPTH_IN_METRES;
  const totalElevationTwoDoors = Math.round(
    elevationTwoDoorQuantity * calculateDoorPrices(data?.data.wall_two_door_type)
  );

  const elevationThreeDoorQuantity =
    data?.data.wall_three_door_quantity *
    data?.data.wall_three_door_width *
    data?.data.wall_three_door_height *
    DOOR_DEPTH_IN_METRES;
  const totalElevationThreeDoors = Math.round(
    elevationThreeDoorQuantity * calculateDoorPrices(data?.data.wall_three_door_type)
  );
  const elevationFourDoorQuantity =
    data?.data.wall_four_door_quantity *
    data?.data.wall_four_door_width *
    data?.data.wall_four_door_height *
    DOOR_DEPTH_IN_METRES;
  const totalElevationFourDoors = Math.round(
    elevationFourDoorQuantity * calculateDoorPrices(data?.data.wall_four_door_type)
  );

  const doorsTotal =
    totalElevationOneDoors + totalElevationTwoDoors + totalElevationThreeDoors + totalElevationFourDoors;

  const foundationDimensions = data?.data.foundation_size || '0';
  const numbers = foundationDimensions.match(/[\d.]+/g) || [];

  const foundationVolume = numbers.reduce((acc: any, num: any) => acc * parseFloat(num), 1) || 0;

  const foundationQuantity = data?.data.legs_steel_column_quantity + data?.data.gable_post_steel_column_quantity;

  const totalFoundationsTotal = foundationVolume * foundationQuantity;

  const foundationConcreteTotal = totalFoundationsTotal * foundationPrice;

  const sideRailsTotal =
    calculateSideRailsPrice(data?.data.side_rails_material, data?.data.side_rails_type) *
    data?.data.side_rails_quantity;

  const gablePostWeight =
    data?.data.gable_post_steel_column_type !== 'INVALID'
      ? Number(data?.data.gable_post_steel_column_type.split('x').pop() || 0)
      : 0;

  const gablePostQuantity = gablePostWeight * data?.data.gable_post_length;
  const gablePostTotal = gablePostQuantity * steelPrice;

  const windBracingSidesQuantity = Math.round(
    data?.data.wind_bracing_sides_quantity * data?.data.wind_bracing_sides_length * WIND_BRACING_WEIGHT
  );

  const windBracingSidesTotal = windBracingSidesQuantity * steelPrice;

  const windBracingRoofQuantity = Math.round(
    WIND_BRACING_WEIGHT * data?.data.wind_bracing_roof_quantity * data?.data.wind_bracing_roof_length
  );
  const windBracingRoofTotal = windBracingRoofQuantity * steelPrice;

  const eavesBeamTotal =
    calculateEavesBeamPrice(data?.data.eaves_beam_steel_column_type) * data?.data.total_eaves_beam_quantity;

  const eavesBeamCleatPlatesTotal = (data?.data.eaves_beam_cleat_plates_quantity || 0) * steelPrice;

  const totalStiffenerWeight = data?.data.stiffeners_quantity * STIFFENER_WEIGHT;

  const stiffenersTotal = steelPrice * totalStiffenerWeight;

  const purlinsTotal = calculatePurlinTypePrices(data?.data.purlin_type) * data?.data.purlin_quantity;

  const carriageBoltsQuantity = data?.data.total_eaves_beam_quantity * 4 + data?.data.purlin_quantity * 4;
  const carriageBoltsTotal = carriageBoltM10x100Price * carriageBoltsQuantity;

  const structuralBoltQuantity = data?.data.total_eaves_beam_quantity * 4 + data?.data.purlin_quantity * 4;
  const strustructuralBoltTotal = structuralBoltQuantity * structuralBoltM16x30Price;
  const roofMaterialCladdingTotal =
    calulateRoofCladdingMaterialPrice(data?.data.roof_cladding_material) *
    data?.data.building_height *
    data?.data.building_width;
  const rafterRestraintsTotal = steelPrice * data?.data.rafter_restraints_quantity * RAFTER_RESTRAINTS_WEIGHT;

  const columnRestraints = data?.data.column_restraints_quantity * COLUMN_RESTRAINTS_WEIGHT * steelPrice;
  const doorWheelsTotal = data?.data.door_wheels_quantity * slidingDoorWheelSetsPrice || 0;
  const doorTracksTotal = data?.data.door_tracks_quantity * slidingDoorTrackPrice || 0;
  const slidingDoorFloorGuidesPriceTotal = data?.data.sliding_door_floor_guides_quantity * slidingDoorFloorGuidesPrice;
  const gutteringTotal = data?.data.guttering_quantity * gutteringPriceByType(data?.data.guttering_type);
  const endPlatesTotal = data?.data.end_plate_quantity * steelPrice;
  const cleaderRailsTotal =
    data?.data.cleader_rail_quantity * calculateCleederRailPriceByType(data?.data.cleader_rail_type);
  const transportForConcretePanelWallsPriceTotal = transportForConcretePanelWallsPrice * 2.2;
  const gutteringDownPipeTotal = data?.data.guttering_downpipe_quantity * heavySteelDownPipe114mmPrice;

  const buildingSize = Math.round(data?.data.no_of_bays * data?.data.building_width);
  const erectionLabourTotal = buildingSize * erectionLabourPrice;
  const concretePrepareAndLayPriceTotal =
    data?.data.no_of_bays * data?.data.building_height * concretePrepareAndLayPrice;
  const createFabricationDrawingsPriceTotal = createFabricationDrawingsPrice;
  const edgeProtectionBeforeRoofInstallationPriceTotal =
    (data?.data.building_width + data?.data.no_of_bays) * 2 * edgeProtectionBeforeRoofInstallationPrice;
  const installSafetyNettingBeforeRoofInstallationPriceTotal =
    installSafetyNettingBeforeRoofInstallationPrice * data?.data.building_width * data?.data.no_of_bays;
  const timberCladdingTotal = claddingQuantity * galvanisedNails75x3mmPrice;
  const boxProfileCladdingTotal = claddingQuantity * 5 * texScrews32mmPrice;
  const compositePanelCladdingTotal = claddingQuantity * 5 * texScrews150mmPrice;
  const fibreCementTotal = claddingQuantity * 4 * texScrews130mmPrice;
  const miscellaneousFixingsPerJobTotal = data?.data.miscellaneous_job_quantity * miscellaneousFixingsPerJobPrice || 0;

  const dieselAllowanceTotal = data?.data.job_length * LITRES_PER_WEEK * dieselAllowancePrice;
  const deliveryToSitePriceTotal = deliveryToSitePrice * data?.data.machinery_required;
  const diggerPriceTotal = data?.data.job_length * diggerPrice;
  const accessPlatformPriceTotal = accessPlatformPrice * data?.data.job_length;
  const teleHandlerPriceTotal = teleHandlerPrice * data?.data.job_length;
  const anglesTotal = data?.data.angles_quantity * heavySectionSteel90x90x8Price * 10.91;

  const doorChannelWeight = Number(data?.data.channel_dimensions.split('x').pop() || 0);

  const channelsTotal = doorChannelWeight * heavySectionSteel180x75x20Price;
  const holdDownBoltsTotal = 4 * data?.data.holddown_bolts_quantity * groundBoltM20x300Price;

  const structuralBolt2PerFrameTotal = data?.data.rafter_restraints_quantity * 2 * structuralBoltM12x40Price;

  const structuralBolts8PerFrameTotal = (24 * data?.data.total_bays_in_length + 1) * structuralBoltM16x50Price;

  const structuralBolts4PerFrameTotal = data?.data.column_restraints_quantity * 4 * structuralBoltM16x50Price;
  const structuralBoltM16x50PriceTotal = structuralBoltM16x50Price * 24;
  const structuralBoltM12x40PriceTotal = structuralBoltM12x40Price * 4 * data?.data.rafter_restraints_quantity;
  const twoPerRafterRestraintsTotal = 2 * data?.data.rafter_restraints_quantity * structuralBoltM16x50Price;

  const internalFlooringQuantity =
    data?.data.internal_flooring_length * data?.data.internal_flooring_width * DEPTH_IN_METRES;
  const internalFlooringTotal = internalFlooringQuantity * concreteFloorPrice;

  const reinforcedFlooringQuantity =
    data?.data.external_flooring_length * data?.data.external_flooring_width * DEPTH_IN_METRES;
  const reinforcedFlooringTotal = reinforcedFlooringQuantity * reinforcedConcreteFloorPrice;

  const buildingLength = data?.data.bay_size * data?.data.no_of_bays;
  const erectionTotal =
    data?.data.erection_services_needed === 'yes'
      ? Math.round(data?.data.building_width * buildingLength * erectionServicesPrice * SQUARE_FOOT_VALUE)
      : 0;

  const rafterSteelColumnWeight = Number(data?.data.rafters_steel_column_type.split('x').pop() || 0);

  const rafterSteelColumnQuantity = Math.round(data?.data.rafter_length * rafterSteelColumnWeight) || 0;

  const rafterSteelTotal = steelPrice * rafterSteelColumnQuantity || 0;

  const legSteelColumnWeight = Number(data?.data.legs_steel_column_type.split('x').pop() || 0);
  const legSteelColumnQuantity =
    Math.round(data?.data.legs_steel_column_quantity * data?.data.legs_steel_column_length * legSteelColumnWeight) || 0;
  const legSteelColumnTotal = steelPrice * legSteelColumnQuantity || 0;

  const steelQuantity = Math.round(
    (rafterSteelColumnQuantity +
      data?.data.column_restraints_quantity +
      data?.data.total_eaves_beam_quantity +
      totalStiffenerWeight +
      gablePostQuantity +
      data?.data.base_plate_quantity +
      data?.data.end_plate_quantity +
      data?.data.purlin_cleat_plates_quantity +
      data?.data.eaves_beam_cleat_plates +
      data?.data.rafter_restraints_quantity +
      legSteelColumnQuantity +
      data?.data.wind_bracing_roof_quantity +
      data?.data.wind_bracing_sides_quantity +
      data?.data.angles_quantity) *
      0.001 || 0
  );

  const steelPaintingTotal = calculateSteelPaintingPrices(data?.data.steel_finish_type) * steelQuantity;

  const paintingJobTotal = data?.data.galvanising_job_quantity * galvanisingJobPrice;

  const purlinCleatTotalWeight = Math.ceil(data?.data.purlin_cleat_plates_quantity * PURLIN_CLEAT_WEIGHT);

  const purlinCleatPlatesTotal = purlinCleatTotalWeight * steelPrice;

  const wallOneCladdingMetres = data?.data.wall_one_cladding_width * data?.data.wall_one_cladding_height || 0;
  const wallOneCladdingTotal =
    Math.round(calulateRoofCladdingMaterialPrice(data?.data.wall_one_cladding_type) * wallOneCladdingMetres) || 0;

  const wallTwoCladdingMetres = data?.data.wall_two_cladding_width * data?.data.wall_two_cladding_height || 0;
  const wallTwoCladdingTotal =
    Math.round(calulateRoofCladdingMaterialPrice(data?.data.wall_two_cladding_type) * wallTwoCladdingMetres) || 0;

  const wallThreeCladdingMetres = data?.data.wall_three_cladding_width * data?.data.wall_three_cladding_height || 0;
  const wallThreeCladdingTotal =
    Math.round(calulateRoofCladdingMaterialPrice(data?.data.wall_three_cladding_type) * wallThreeCladdingMetres) || 0;

  const wallFourCladdingMetres = data?.data.wall_four_cladding_width * data?.data.wall_four_cladding_height || 0;
  const wallFourCladdingTotal =
    Math.round(calulateRoofCladdingMaterialPrice(data?.data.wall_four_cladding_type) * wallFourCladdingMetres) || 0;

  const elevationOneWallQuantity = data?.data.wall_one_length * data?.data.wall_one_height || 0;
  const elevationTwoWallQuantity = data?.data.wall_two_length * data?.data.wall_two_height || 0;
  const elevationThreeWallQuantity = data?.data.wall_three_length * data?.data.wall_three_height || 0;
  const elevationFourWallQuantity = data?.data.wall_four_length * data?.data.wall_four_height || 0;

  const totalPrice =
    dieselAllowanceTotal +
    deliveryToSitePriceTotal +
    diggerPriceTotal +
    accessPlatformPriceTotal +
    purlinCleatPlatesTotal +
    teleHandlerPriceTotal +
    wallOneCladdingTotal +
    wallTwoCladdingTotal +
    wallThreeCladdingTotal +
    wallFourCladdingTotal +
    erectionLabourTotal +
    concretePrepareAndLayPriceTotal +
    createFabricationDrawingsPriceTotal +
    edgeProtectionBeforeRoofInstallationPriceTotal +
    installSafetyNettingBeforeRoofInstallationPriceTotal +
    foundationConcreteTotal +
    rafterSteelTotal +
    legSteelColumnTotal +
    transportForConcretePanelWallsPriceTotal +
    gablePostTotal +
    doorWheelsTotal +
    eavesBeamCleatPlatesTotal +
    doorTracksTotal +
    structuralBolts4PerFrameTotal +
    windBracingRoofTotal +
    windBracingSidesTotal +
    eavesBeamTotal +
    carriageBoltsTotal +
    strustructuralBoltTotal +
    stiffenersTotal +
    purlinsTotal +
    roofMaterialCladdingTotal +
    gutteringDownPipeTotal +
    gutteringTotal +
    basePlateTotal +
    endPlatesTotal +
    cleaderRailsTotal +
    rafterRestraintsTotal +
    columnRestraints +
    claddingPriceTotal +
    structuralBolt2PerFrameTotal +
    anglesTotal +
    slidingDoorFloorGuidesPriceTotal +
    wallsTotal +
    channelsTotal +
    holdDownBoltsTotal +
    structuralBolts8PerFrameTotal +
    sideRailsTotal +
    timberCladdingTotal +
    boxProfileCladdingTotal +
    compositePanelCladdingTotal +
    fibreCementTotal +
    miscellaneousFixingsPerJobTotal +
    structuralBoltM16x50PriceTotal +
    structuralBoltM12x40PriceTotal +
    twoPerRafterRestraintsTotal +
    internalFlooringTotal +
    reinforcedConcreteFloorPrice +
    reinforcedFlooringTotal +
    steelPaintingTotal +
    paintingJobTotal +
    erectionTotal +
    doorsTotal;

  useEffect(() => {
    setPrice(Math.round(totalPrice));
  }, [totalPrice, setPrice]);

  return (
    <DefaultLayout>
      {isLoading && <Loader />}
      {isError && <TableError />}
      {data?.data === null && (
        <tr>
          <TableData>No data</TableData>
        </tr>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className=" flex flex-row items-center">
          <button
            title=""
            onClick={goBack}
            className=" mr-4 cursor-pointer rounded-full bg-white p-3  hover:bg-gray-200">
            <ArrowLeftIcon className=" h-4" />
          </button>
          <h2 className="text-base font-bold text-black">Quotation Details</h2>
        </div>

        <div className=" mb-4 flex flex-row gap-x-4">
          <Link
            to={`/dashboard/quotations/preview/${number}`}
            className="inline-flex items-center justify-center rounded bg-primary px-5 py-2 text-center text-sm font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
            Preview
          </Link>

          <Link
            to={`/dashboard/quotations/edit/${number}`}
            className="inline-flex items-center justify-center rounded bg-primary px-5 py-2 text-center text-sm font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
            Edit Material Details
          </Link>

          <Link
            to={`/dashboard/quotation-form/edit/${number}`}
            className="inline-flex items-center justify-center rounded  bg-primary px-5 py-2 text-center text-sm font-medium text-white hover:bg-opacity-90 lg:px-6 xl:px-8">
            Edit Quotation
          </Link>
        </div>
      </div>

      <div className="  bg-white text-base text-[#000]">
        <h2 className=" p-4 font-bold text-sky-700 underline">Structure Information</h2>
        <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6">
          <Entry title="Building Purpose" value={data?.data.building_type} />
          <Entry title="Building Length" value={formatNumbers(data?.data.no_of_bays * data?.data.bay_size) + ' m'} />
          <Entry title="Building Height" value={data?.data.building_height + ' ' + data?.data.building_height_units} />
          <Entry title="Building Width" value={data?.data.building_width + ' ' + data?.data.building_width_units} />
          <Entry title="Roof Shape" value={data?.data.roof_shape} />
          <Entry title="Bay Size" value={data?.data.bay_size} />
          <Entry title="Roof Cladding Material" value={data?.data.roof_cladding_material} />
          <Entry title="Roof Colour" value={data?.data.roof_color} />
          <Entry title="Roof Ridge Type" value={data?.data.ridge_type} />

          <Entry title="Erection Services" value={data?.data.erection_services_needed === 'yes' ? 'Yes' : 'No'} />
          <Entry
            title="Roof Pitch"
            value={
              data?.data.roof_mono_pitch_degrees +
                '°' +
                ` (Cos Value : ${Math.cos((Math.PI / 180) * data?.data.roof_mono_pitch_degrees).toFixed(3)})` || '0°'
            }
          />
        </div>
        <TableContainer sx={{ maxHeight: 600 }}>
          <Table stickyHeader aria-label="sticky table">
            <TableHead>
              <TableRow className="bg-[#d6d5d5] ">
                {quotationDetailsColumns.map((column) => (
                  <TableCell key={column.id} className={`th font-bold`}>
                    {column.name}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <tbody className="">
              <Title text="Galvanising & Painting" />
              <tr>
                <TableData>Steel Finish</TableData>
                <TableData>Galvanised (or) Gloss Finish</TableData>
                <TableData>
                  {data?.data.steel_finish_type}{' '}
                  {data?.data.steel_paint_colour.length === 0
                    ? ' - No Finish Required'
                    : ` - ${data?.data.steel_paint_colour}`}
                </TableData>

                <TableData>Tonnes</TableData>
                <TableData>{steelQuantity}</TableData>
                <TableData>{calculateSteelPaintingPrices(data?.data.steel_finish_type)}</TableData>
                <TableData>{formatNumbers(steelPaintingTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Painting (or) Galvanising</TableData>
                <TableData>Delivery Costs</TableData>
                <TableData>Steel Column (Heavy Section)</TableData>
                <TableData>Jobs</TableData>
                <TableData>{data?.data.galvanising_job_quantity}</TableData>
                <TableData>{galvanisingJobPrice}</TableData>
                <TableData>{formatNumbers(paintingJobTotal)}</TableData>
              </tr>

              <Title text="Steel" />
              <tr>
                <TableData>Rafters</TableData>
                <TableData>Steel Column (Heavy Section) </TableData>
                <TableData>{data?.data.rafters_steel_column_type || 'Invalid'} </TableData>
                <TableData>Total Weight (Kg) per meter</TableData>
                <TableData>{formatNumbers(rafterSteelColumnQuantity)} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(rafterSteelTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Legs / Columns</TableData>
                <TableData>Steel Column (Heavy Section) </TableData>
                <TableData>{data?.data.legs_steel_column_type || 'N / A'} </TableData>
                <TableData>Total Weight (Kg) per meter</TableData>
                <TableData>{legSteelColumnQuantity} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(legSteelColumnTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Gable Posts</TableData>
                <TableData>Steel Column (Heavy Section)</TableData>
                <TableData>{data?.data.gable_post_steel_column_type || 0} </TableData>
                <TableData>Total Weight (Kg) per meter</TableData>
                <TableData>{gablePostQuantity} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(gablePostTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Base Plate</TableData>
                <TableData>Steel (Heavy Section)</TableData>
                <TableData>{data?.data.base_plate_type}</TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{calculateTotalBasePlates(data?.data.base_plate_type)}</TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(basePlateTotal)}</TableData>
              </tr>
              <tr>
                <TableData>End Plates</TableData>
                <TableData>Steel (Heavy Section)</TableData>
                <TableData>150mm x 12mm</TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{data?.data.end_plate_quantity || 0} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(endPlatesTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Stiffeners (3.77 kg) - Heavy Section</TableData>
                <TableData>Steel (Heavy Section) </TableData>
                <TableData>3.77 kg</TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{formatNumbers(totalStiffenerWeight) || 0} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(stiffenersTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Purlin Cleat Plates</TableData>
                <TableData>Steel (Heavy Section)</TableData>
                <TableData>150mm Cleat (1.4kg) </TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{purlinCleatTotalWeight || 0} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(purlinCleatPlatesTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Eaves Beam Cleat Plates</TableData>
                <TableData>Steel (Heavy Section)</TableData>
                <TableData>Cleat </TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{data?.data.eaves_beam_cleat_plates_quantity || 0} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(eavesBeamCleatPlatesTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Rafter Restraints</TableData>
                <TableData>Steel (Heavy Section) </TableData>
                <TableData>50mm x 10mm </TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{data?.data.rafter_restraints_quantity} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(rafterRestraintsTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Column Restraints</TableData>
                <TableData>Steel (Heavy Section) </TableData>
                <TableData>50mm x 10mm </TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{data?.data.column_restraints_quantity} </TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(columnRestraints)}</TableData>
              </tr>

              <tr>
                <TableData>Wind Bracing (Roof)</TableData>
                <TableData>Steel CHS</TableData>
                <TableData>{data?.data.wind_bracing_roof_length + 'm' || 0} </TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{windBracingRoofQuantity || 0}</TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(windBracingRoofTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Wind Bracing Type (Sides)</TableData>
                <TableData>Steel CHS </TableData>
                <TableData>{data?.data.wind_bracing_sides_length + 'm' || 0} </TableData>
                <TableData>Total Weight (Kg)</TableData>
                <TableData>{windBracingSidesQuantity || 0}</TableData>
                <TableData>{steelPrice}</TableData>
                <TableData>{formatNumbers(windBracingSidesTotal)}</TableData>
              </tr>

              <Title text="Roof" />

              <tr>
                <TableData>Roof Cladding Material</TableData>
                <TableData>{data?.data.roof_cladding_material || 'N / A'}</TableData>
                <TableData>{data?.data.roof_color || 'N / A'} </TableData>
                <TableData>
                  Meters<sup>2</sup>
                </TableData>
                <TableData>{data?.data.roof_cladding_quantity || 0} </TableData>
                <TableData>{calulateRoofCladdingMaterialPrice(data?.data.roof_cladding_material)}</TableData>
                <TableData>{formatNumbers(roofMaterialCladdingTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Purlins</TableData>
                <TableData>Purlin System</TableData>
                <TableData>{data?.data.purlin_system || 'N / A'} </TableData>
                <TableData>Total Length (m)</TableData>
                <TableData>{data?.data.purlin_quantity || 0} </TableData>
                <TableData>{calculatePurlinTypePrices(data?.data.purlin_type)}</TableData>
                <TableData>{formatNumbers(purlinsTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Eaves Beam</TableData>
                <TableData>Purlin System </TableData>
                <TableData>{data?.data.purlin_system || 'N / A'} </TableData>
                <TableData>Total Length (m)</TableData>
                <TableData>{data?.data.total_eaves_beam_quantity || 0} </TableData>
                <TableData>{eavesTimber6096BayTimberPrice}</TableData>
                <TableData>{formatNumbers(eavesBeamTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Cleader Rails</TableData>
                <TableData>Purlin System</TableData>
                <TableData>{data?.data.purlin_system || 'N / A'} </TableData>
                <TableData>Total Length (m)</TableData>
                <TableData>{data?.data.cleader_rail_quantity || 0} </TableData>
                <TableData>{calculateCleederRailPriceByType(data?.data.cleader_rail_type)}</TableData>
                <TableData>{formatNumbers(cleaderRailsTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Carriage Bolts</TableData>
                <TableData>Structural Bolts</TableData>
                <TableData>N/A</TableData>
                <TableData>Per Item</TableData>
                <TableData>{formatNumbers(carriageBoltsQuantity)} </TableData>
                <TableData>{carriageBoltM10x100Price}</TableData>
                <TableData>{formatNumbers(carriageBoltsTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Structural Bolts</TableData>
                <TableData>Structural Bolts </TableData>
                <TableData>N/A</TableData>
                <TableData>Per Item</TableData>
                <TableData>{formatNumbers(structuralBoltQuantity)} </TableData>
                <TableData>{structuralBoltM16x30Price}</TableData>
                <TableData>{formatNumbers(strustructuralBoltTotal)}</TableData>
              </tr>

              <Title text="Walls" />

              <tr>
                <TableData>Elevation One</TableData>
                <TableData>{data?.data.wall_one_wall_material || 'N/A'} </TableData>
                <TableData>{data?.data.wall_one_thickness || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{formatNumbers(elevationOneWallQuantity)}</TableData>
                <TableData>{calculateWallPrices(data?.data.wall_one_thickness)}</TableData>
                <TableData>{formatNumbers(totalElevationOneWalls)}</TableData>
              </tr>
              <tr>
                <TableData>Elevation Two</TableData>
                <TableData>{data?.data.wall_two_wall_material || 'N/A'} </TableData>
                <TableData>{data?.data.wall_two_thickness || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{formatNumbers(elevationTwoWallQuantity)}</TableData>
                <TableData>{calculateWallPrices(data?.data.wall_two_thickness)}</TableData>
                <TableData>{formatNumbers(totalElevationTwoWalls)}</TableData>
              </tr>
              <tr>
                <TableData>Elevation Three</TableData>
                <TableData>{data?.data.wall_three_wall_material || 'N/A'} </TableData>
                <TableData>{data?.data.wall_three_thickness || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{formatNumbers(elevationThreeWallQuantity)}</TableData>
                <TableData>{calculateWallPrices(data?.data.wall_three_thickness)}</TableData>
                <TableData>{formatNumbers(totalElevationThreeWalls)}</TableData>
              </tr>
              <tr>
                <TableData>Elevation Four</TableData>
                <TableData>{data?.data.wall_four_wall_material || 'N/A'} </TableData>
                <TableData>{data?.data.wall_four_thickness || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{formatNumbers(elevationFourWallQuantity)}</TableData>
                <TableData>{calculateWallPrices(data?.data.wall_four_thickness)}</TableData>
                <TableData>{formatNumbers(totalElevationFourWalls)}</TableData>
              </tr>
              <tr>
                <TableData>Angles</TableData>
                <TableData>Steel (Heavy Section)</TableData>
                <TableData>90mm x 90mm x 8mm</TableData>
                <TableData>Weight (Kg)</TableData>
                <TableData>{data?.data.angle_quantity || 0} </TableData>
                <TableData>{heavySectionSteel90x90x8Price}</TableData>
                <TableData>{formatNumbers(anglesTotal)}</TableData>
              </tr>

              <Title text="Cladding" />
              <tr>
                <TableData>Elevation One</TableData>
                <TableData>Cladding </TableData>
                <TableData>{data?.data.wall_one_cladding_type || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{wallOneCladdingMetres}</TableData>
                <TableData>{calulateRoofCladdingMaterialPrice(data?.data.wall_one_cladding_type)}</TableData>
                <TableData>{formatNumbers(wallOneCladdingTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Elevation Two</TableData>
                <TableData>Cladding </TableData>
                <TableData>{data?.data.wall_two_cladding_type || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{wallTwoCladdingMetres}</TableData>
                <TableData>{calulateRoofCladdingMaterialPrice(data?.data.wall_two_cladding_type)}</TableData>
                <TableData>{formatNumbers(wallTwoCladdingTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Elevation Three</TableData>
                <TableData>Cladding </TableData>
                <TableData>{data?.data.wall_three_cladding_type || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{wallThreeCladdingMetres}</TableData>
                <TableData>{calulateRoofCladdingMaterialPrice(data?.data.wall_three_cladding_type)}</TableData>
                <TableData>{formatNumbers(wallThreeCladdingTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Elevation Four</TableData>
                <TableData>Cladding </TableData>
                <TableData>{data?.data.wall_four_cladding_type || 'N/A'} </TableData>
                <TableData>Square Metres</TableData>
                <TableData>{wallFourCladdingMetres}</TableData>
                <TableData>{calulateRoofCladdingMaterialPrice(data?.data.wall_four_cladding_type)}</TableData>
                <TableData>{formatNumbers(wallFourCladdingTotal)}</TableData>
              </tr>

              <tr>
                <TableData>Side Rails</TableData>
                <TableData>Steel (Cold-Rolled) or Timber </TableData>
                <TableData>
                  {data?.data.side_rails_material +
                    ' - ' +
                    data?.data.side_rails_type +
                    ' (' +
                    data?.data.side_rails_spacing +
                    ' m spacing)' || 'N / A'}
                </TableData>
                <TableData>Total Length (m)</TableData>
                <TableData>{data?.data.side_rails_quantity || 0} </TableData>
                <TableData>
                  {calculateSideRailsPrice(data?.data.side_rails_material, data?.data.side_rails_type)}
                </TableData>
                <TableData>{formatNumbers(sideRailsTotal)}</TableData>
              </tr>

              <Title text="Guttering" />
              <tr>
                <TableData>Guttering</TableData>
                <TableData>Plastic </TableData>
                <TableData>{data?.data.guttering_type || 'N / A'} </TableData>
                <TableData>Total Length (m)</TableData>
                <TableData>{data?.data.guttering_quantity || 0} </TableData>
                <TableData>{gutteringPriceByType(data?.data.guttering_type)}</TableData>
                <TableData>{formatNumbers(gutteringTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Guttering Brackets</TableData>
                <TableData>Plastic</TableData>
                <TableData>Bracket </TableData>
                <TableData>Quantity</TableData>
                <TableData>{data?.data.guttering_brackets_quantity || 0} </TableData>
                <TableData>0</TableData>
                <TableData>0</TableData>
              </tr>
              <tr>
                <TableData>Guttering Downpipe</TableData>
                <TableData>Plastic </TableData>
                <TableData>{data?.data.guttering_downpipe_dimensions || 'N / A'} </TableData>
                <TableData>Quantity</TableData>
                <TableData>{data?.data.guttering_downpipe_quantity || 0} </TableData>
                <TableData>{heavySteelDownPipe114mmPrice}</TableData>
                <TableData>{formatNumbers(gutteringDownPipeTotal)}</TableData>
              </tr>

              <Title text="Doors" />
              <tr>
                <TableData>Elevation One</TableData>
                <TableData>{data?.data.wall_one_door_type || 'N/A'} </TableData>
                <TableData>
                  {data?.data.wall_one_door_quantity +
                    ' - ' +
                    '' +
                    data?.data.wall_one_door_width +
                    'm' +
                    ' x ' +
                    data?.data.wall_one_door_height +
                    'm' +
                    'x' +
                    '0.2m'}
                </TableData>
                <TableData>Square Meters & Quantity</TableData>
                <TableData>{elevationOneDoorQuantity}</TableData>
                <TableData>{calculateDoorPrices(data?.data.wall_one_door_type)}</TableData>
                <TableData>{formatNumbers(totalElevationOneDoors)}</TableData>
              </tr>
              <tr>
                <TableData>Elevation Two</TableData>
                <TableData>{data?.data.wall_two_door_type || 'N/A'} </TableData>
                <TableData>
                  {data?.data.wall_two_door_quantity +
                    ' - ' +
                    '' +
                    data?.data.wall_two_door_width +
                    'm' +
                    ' x ' +
                    data?.data.wall_two_door_height +
                    'm' +
                    'x' +
                    '0.2m'}
                </TableData>
                <TableData>Square Meters & Quantity</TableData>
                <TableData>{elevationTwoDoorQuantity}</TableData>
                <TableData>{calculateDoorPrices(data?.data.wall_two_door_type)}</TableData>
                <TableData>{formatNumbers(totalElevationTwoDoors)}</TableData>
              </tr>
              <tr>
                <TableData>Elevation Three</TableData>
                <TableData>{data?.data.wall_three_door_type || 'N/A'} </TableData>
                <TableData>
                  {data?.data.wall_three_door_quantity +
                    ' - ' +
                    '' +
                    data?.data.wall_three_door_width +
                    'm' +
                    ' x ' +
                    data?.data.wall_three_door_height +
                    'm' +
                    'x' +
                    '0.2m'}
                </TableData>
                <TableData>Square Meters & Quantity</TableData>
                <TableData>{elevationThreeDoorQuantity}</TableData>
                <TableData>{calculateDoorPrices(data?.data.wall_three_door_type)}</TableData>
                <TableData>{formatNumbers(totalElevationThreeDoors)}</TableData>
              </tr>
              <tr>
                <TableData>Elevation Four</TableData>
                <TableData>{data?.data.wall_four_door_type || 'N/A'} </TableData>
                <TableData>
                  {data?.data.wall_four_door_quantity +
                    ' - ' +
                    '' +
                    data?.data.wall_four_door_width +
                    'm' +
                    ' x ' +
                    data?.data.wall_four_door_height +
                    'm' +
                    'x' +
                    '0.2m'}
                </TableData>
                <TableData>Square Meters & Quantity</TableData>
                <TableData>{elevationFourDoorQuantity}</TableData>
                <TableData>{calculateDoorPrices(data?.data.wall_four_door_type)}</TableData>
                <TableData>{formatNumbers(totalElevationFourDoors)}</TableData>
              </tr>
              <tr>
                <TableData>Door Channels</TableData>
                <TableData>Steel (Heavy Section)</TableData>
                <TableData>{data?.data.channel_dimensions + ' kg/m' || 'N / A'} </TableData>
                <TableData>Weight (Kg) per meter</TableData>
                <TableData>{doorChannelWeight} </TableData>
                <TableData>{heavySectionSteel180x75x20Price}</TableData>
                <TableData>{formatNumbers(channelsTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Sliding Door Wheels</TableData>
                <TableData>Sliding Door Parts</TableData>
                <TableData>Wheels </TableData>
                <TableData>Quantity </TableData>
                <TableData>{data?.data.door_wheels_quantity || 0} </TableData>
                <TableData>{slidingDoorWheelSetsPrice}</TableData>
                <TableData>{formatNumbers(doorWheelsTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Sliding Door Tracks</TableData>
                <TableData>Sliding Door Parts</TableData>
                <TableData>Tracks </TableData>
                <TableData>Total Length (m)</TableData>
                <TableData>{data?.data.door_tracks_quantity || 0} </TableData>
                <TableData>{slidingDoorTrackPrice}</TableData>
                <TableData>{formatNumbers(doorTracksTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Sliding Door Floor Guides</TableData>
                <TableData>Sliding Door Parts </TableData>
                <TableData>Floor Guides </TableData>
                <TableData>Total Length (m)</TableData>
                <TableData>{data?.data.sliding_door_floor_guides_quantity || 0} </TableData>
                <TableData>{slidingDoorFloorGuidesPrice}</TableData>
                <TableData>{formatNumbers(slidingDoorFloorGuidesPriceTotal)}</TableData>
              </tr>
              <Title text="Fixings" />
              <tr>
                <TableData>Hold-down bolts</TableData>
                <TableData>Ground Bolts</TableData>
                <TableData>20 x 300mm </TableData>
                <TableData>Quantity</TableData>
                <TableData>{data?.data.holddown_bolts_quantity || 0} </TableData>
                <TableData>{groundBoltM20x300Price}</TableData>
                <TableData>{formatNumbers(holdDownBoltsTotal)}</TableData>
              </tr>
              <Title text="Connection Bolts" />
              <tr>
                <TableData>8 per connection 3 x connections per frame</TableData>
                <TableData>Structural Bolts</TableData>
                <TableData>m16 x 50mm</TableData>
                <TableData>Quantity</TableData>
                <TableData>{formatNumbers(24 * data?.data.total_bays_in_length + 1)} </TableData>
                <TableData>{structuralBoltM16x50Price}</TableData>
                <TableData>{formatNumbers(structuralBolts8PerFrameTotal)}</TableData>
              </tr>
              <tr>
                <TableData>4 per column restraint</TableData>
                <TableData>Structural Bolts</TableData>
                <TableData>m16 x 50mm</TableData>
                <TableData>Quantity</TableData>
                <TableData>{formatNumbers(data?.data.column_restraints_quantity * 4) || 0} </TableData>
                <TableData>{structuralBoltM16x50Price}</TableData>
                <TableData>{formatNumbers(structuralBolts4PerFrameTotal)}</TableData>
              </tr>
              <tr>
                <TableData>2 per rafter restraint </TableData>
                <TableData>Structural Bolts</TableData>
                <TableData>m12 x 40mm </TableData>
                <TableData>Quantity</TableData>
                <TableData>{formatNumbers(data?.data.rafter_restraints_quantity * 2) || 0} </TableData>
                <TableData>{structuralBoltM12x40Price}</TableData>
                <TableData>{formatNumbers(structuralBolt2PerFrameTotal)}</TableData>
              </tr>
              <Title text="Cladding Fixings" />
              <tr>
                <TableData>Timber Cladding </TableData>
                <TableData>Consumables </TableData>
                <TableData>Galvanised nails </TableData>
                <TableData>Per sqm of cladding (quantity)</TableData>
                <TableData>{claddingQuantity} </TableData>
                <TableData>{galvanisedNails75x3mmPrice}</TableData>
                <TableData>{formatNumbers(timberCladdingTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Box Profile 0.5mm Cladding </TableData>
                <TableData>Consumables </TableData>
                <TableData>Tex Screws</TableData>
                <TableData>Per sqm of cladding x 5</TableData>
                <TableData>{formatNumbers(claddingQuantity * 5)} </TableData>
                <TableData>{texScrews32mmPrice}</TableData>
                <TableData>{formatNumbers(boxProfileCladdingTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Composite panel cladding </TableData>
                <TableData>Consumables </TableData>
                <TableData>Tex Screws</TableData>
                <TableData>Per sqm of cladding x 5</TableData>
                <TableData>{formatNumbers(claddingQuantity * 5)} </TableData>
                <TableData>{texScrews150mmPrice}</TableData>
                <TableData>{formatNumbers(compositePanelCladdingTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Fibre cement</TableData>
                <TableData>Consumables </TableData>
                <TableData>Tex Screws</TableData>
                <TableData>Per sqm of cladding x 4</TableData>
                <TableData>{claddingQuantity * 4} </TableData>
                <TableData>{texScrews130mmPrice}</TableData>
                <TableData>{formatNumbers(fibreCementTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Miscellaneous fixings/per job </TableData>
                <TableData>Consumables </TableData>
                <TableData>Miscellaneous</TableData>
                <TableData>Quantity</TableData>
                <TableData>{data?.data.miscellaneous_job_quantity} </TableData>
                <TableData>{miscellaneousFixingsPerJobPrice}</TableData>
                <TableData>{formatNumbers(miscellaneousFixingsPerJobTotal)}</TableData>
              </tr>
              {/* Delivery Cost */}
              <Title text="Plant and Machinery" />
              <tr>
                <TableData>Delivery to site</TableData>
                <TableData>Plant-hire</TableData>
                <TableData>Delivery Cost</TableData>
                <TableData>£/mile</TableData>
                {/* todo: change this to miles */}
                <TableData>{data?.data.machinery_required}</TableData>
                <TableData>{deliveryToSitePrice}</TableData>
                <TableData>{formatNumbers(deliveryToSitePriceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Tele handler</TableData>
                <TableData>Plant-hire</TableData>
                <TableData>Tele-handler</TableData>
                <TableData>Quantity</TableData>
                <TableData>{data?.data.job_length}</TableData>
                <TableData>{teleHandlerPrice}</TableData>
                <TableData>{formatNumbers(teleHandlerPriceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Digger</TableData>
                <TableData>Plant-hire</TableData>
                <TableData>Digger</TableData>
                <TableData>Quantity</TableData>
                <TableData>{data?.data.job_length}</TableData>
                <TableData>{diggerPrice}</TableData>
                <TableData>{formatNumbers(diggerPriceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Access platform</TableData>
                <TableData>Plant-hire</TableData>
                <TableData>Access platform</TableData>
                <TableData>Quantity</TableData>
                <TableData>{data?.data.job_length}</TableData>
                <TableData>{accessPlatformPrice}</TableData>
                <TableData>{formatNumbers(accessPlatformPriceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Diesel</TableData>
                <TableData>Plant-hire</TableData>
                <TableData>Fuel (diesel)</TableData>
                <TableData>Litres</TableData>
                <TableData>{data?.data.job_length}</TableData>
                <TableData>{dieselAllowancePrice}</TableData>
                <TableData>{formatNumbers(dieselAllowanceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Transport for concrete panel walls</TableData>
                <TableData>Concrete Panel Wall</TableData>
                <TableData>Delivery Cost</TableData>
                <TableData>£/mile</TableData>
                <TableData>N/A</TableData>
                <TableData>{transportForConcretePanelWallsPrice}</TableData>
                <TableData>{formatNumbers(transportForConcretePanelWallsPriceTotal)}</TableData>
              </tr>
              <Title text="Labour" />
              <tr>
                <TableData>Erection labour</TableData>
                <TableData>Labour</TableData>
                <TableData>Per square meter</TableData>
                <TableData>Per square meter of structure</TableData>
                <TableData>{buildingSize}</TableData>
                <TableData>{erectionLabourPrice}</TableData>
                <TableData>{formatNumbers(erectionLabourTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Create fabrication drawings </TableData>
                <TableData>Labour</TableData>
                <TableData>Per square meter</TableData>
                <TableData>Per square meter of structure</TableData>
                <TableData>{buildingSize}</TableData>
                <TableData>{createFabricationDrawingsPrice}</TableData>
                <TableData>{formatNumbers(createFabricationDrawingsPriceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Install saftey netting before roof installation </TableData>
                <TableData>Labour</TableData>
                <TableData>Per square meter</TableData>
                <TableData>Per square meter of structure</TableData>
                <TableData>{buildingSize}</TableData>
                <TableData>{installSafetyNettingBeforeRoofInstallationPrice}</TableData>
                <TableData>{formatNumbers(installSafetyNettingBeforeRoofInstallationPriceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Edge protecton before roof installation </TableData>
                <TableData>Labour</TableData>
                <TableData>Per square meter</TableData>
                <TableData>Per square meter of structure</TableData>
                <TableData>{buildingSize}</TableData>
                <TableData>{edgeProtectionBeforeRoofInstallationPrice}</TableData>
                <TableData>{formatNumbers(edgeProtectionBeforeRoofInstallationPriceTotal)}</TableData>
              </tr>

              <Title text="Floor & Concrete" />
              <tr>
                <TableData>Concrete Foundations</TableData>
                <TableData>John Cranna Type</TableData>
                <TableData>{data?.data.foundation_size || 'N / A'} </TableData>
                <TableData>Cubic Metres</TableData>
                <TableData>{formatNumbers(totalFoundationsTotal)}</TableData>
                <TableData>{foundationPrice}</TableData>
                <TableData>{formatNumbers(foundationConcreteTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Concrete prepare and lay </TableData>
                <TableData>Labour</TableData>
                <TableData>Per square meter</TableData>
                <TableData>Per square meter of structure</TableData>
                <TableData>{buildingSize}</TableData>
                <TableData>{concretePrepareAndLayPrice}</TableData>
                <TableData>{formatNumbers(concretePrepareAndLayPriceTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Concrete Floor ( Internal )</TableData>
                <TableData>Concrete</TableData>
                <TableData>
                  {data?.data.internal_flooring_length}m x {data?.data.internal_flooring_width}m x 0.15m
                </TableData>
                <TableData>Cubic Metres</TableData>
                <TableData>{formatNumbers(internalFlooringQuantity)}</TableData>
                <TableData>{concreteFloorPrice}</TableData>
                <TableData>{formatNumbers(internalFlooringTotal)}</TableData>
              </tr>
              <tr>
                <TableData>Reinforced Concrete Floor (External)</TableData>
                <TableData>Reinforced Concrete</TableData>
                <TableData>10m x 10m x 0.15m</TableData>
                <TableData>Cubic Metres</TableData>
                <TableData>{formatNumbers(reinforcedFlooringQuantity)}</TableData>
                <TableData>{reinforcedConcreteFloorPrice}</TableData>
                <TableData>{formatNumbers(reinforcedFlooringTotal)}</TableData>
              </tr>
            </tbody>
          </Table>
        </TableContainer>{' '}
      </div>

      <div className="h-10 "></div>
    </DefaultLayout>
  );
};

export default QuotationDetails;

interface EntryProps {
  title: string;
  value: string | number;
}

const Entry: FC<EntryProps> = ({ title, value }) => {
  return (
    <div className=" flex flex-col justify-between p-4">
      <p className="text-[14px] font-bold">{title}</p>
      <p className=" text-13">{value}</p>
    </div>
  );
};

const Title = ({ text }: { text: string }) => {
  return (
    <tr>
      <td className="px-4 py-3 text-sm font-bold text-sky-700 underline">{text}</td>
      <td />
      <td />
      <td />
      <td />
      <td />
      <td />
    </tr>
  );
};

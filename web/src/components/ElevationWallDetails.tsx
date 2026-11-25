import React from 'react';
import { ElevationTitle, ListItem } from './Notes';

interface ElevationaWallDetailsProps {
  title: string;
  wallsNeeded: boolean;
  wallMaterial: string;
  wallHeight: string;
  wallThickness: string;
  claddingNeeded: boolean;
  claddingType?: string;
  doorsNeeded: boolean;
  doorQuantity?: number;
  doorType?: string;
  doorWidth?: number;
  doorHeight?: number;
  cantileverNeeded: boolean;
  cantileverSize?: string;
}

const ElevationWallDetails: React.FC<ElevationaWallDetailsProps> = ({
  title,
  wallsNeeded,
  wallMaterial,
  wallHeight,
  wallThickness,
  claddingNeeded,
  claddingType,
  doorsNeeded,
  doorQuantity,
  doorType,
  doorWidth,
  doorHeight,
  cantileverNeeded,
  cantileverSize
}) => {
  if (!wallsNeeded) return null;

  return (
    <>
      <ElevationTitle text={title} />
      <ul className="ml-4 list-disc">
        <ListItem title="Walls" text={`${wallMaterial} panels of ${wallHeight}m high and ${wallThickness} thick.`} />

        {claddingNeeded && claddingType && (
          <ListItem title="Cladding" text={`${claddingType} cladding will be provided.`} />
        )}

        {doorsNeeded && (
          <ListItem
            title="Doors"
            text={`${doorQuantity} ${doorType} with dimensions ${doorWidth}m wide x ${doorHeight}m high.`}
          />
        )}

        {cantileverNeeded && cantileverSize && (
          <ListItem
            title="Cantilever"
            text={`A cantilever of ${cantileverSize} will be supplied for this elevation.`}
          />
        )}
      </ul>
    </>
  );
};

export default ElevationWallDetails;

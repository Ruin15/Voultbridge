import { FONT_FAMILIES } from '@/constants/fonts';
import DirectionConfirmation from '../../../../components/Modal/StationCard/components/DirectionConfirmation';
import ChargerPointCard from '../../../../components/Modal/StationCard/components/ChargerPointCard';
import useDirectionConfirmation from '../../../../components/Modal/StationCard/hooks/useDirectionConfirmation';
import { getChargerPointStatus } from '../../../../utils/station';
import AvailableHoursChip from '../AvailableHoursChip';
import StationGallery from '../../../../components/Station/shared/components/StationGallery';
import MapPreview from '../MapPreview';
import StationActions from '../../../../components/Station/shared/components/StationActions';
import StationAvailabilitySummary from '../StationAvailabilitySummary';
import StationDetailsSectionHeading from '../StationDetailsSectionHeading';
import StationInfoRow from '../StationInfoRow';
import {
  STATION_DETAILS_COLORS,
  STATION_DETAILS_LAYOUT,
} from '../../constants/stationDetails.constants';
import { sortChargerPointsByAvailability } from '../../../../components/Station/shared/helpers/sortChargerPointsByAvailability';
import type { StationDetailsViewModel } from '../../types/stationDetails.types';
import { ScrollView, Text, View } from 'react-native';
import { useEffect, useState } from 'react';

type StationDetailsContentProps = {
  station: StationDetailsViewModel;
  fontsLoaded: boolean;
  unit: (value: number) => number;
  bottomInset: number;
  onStartCharging: (stationId: string) => void;
};

export default function StationDetailsContent({
  station,
  fontsLoaded,
  unit,
  bottomInset,
  onStartCharging,
}: StationDetailsContentProps) {
  const direction = useDirectionConfirmation(station.coordinate);
  const [selectedChargerId, setSelectedChargerId] = useState<string | null>(null);
  const outputs = [...new Set(station.chargers.map((charger) => charger.output))];

  useEffect(() => {
    setSelectedChargerId(null);
  }, [station.id]);

  return (
    <>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          width: '100%',
          maxWidth: unit(STATION_DETAILS_LAYOUT.contentMaxWidth),
          alignSelf: 'center',
          gap: unit(STATION_DETAILS_LAYOUT.sectionGap),
          paddingHorizontal: unit(STATION_DETAILS_LAYOUT.pageInset),
          paddingTop: unit(STATION_DETAILS_LAYOUT.pageInset),
          paddingBottom: unit(STATION_DETAILS_LAYOUT.sectionGap),
        }}
      >
        <View style={{ gap: unit(STATION_DETAILS_LAYOUT.cardGap) }}>
          <StationAvailabilitySummary
            station={station}
            outputs={outputs}
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
          <StationInfoRow
            distance={station.distanceLabel}
            price={station.lowestPriceLabel}
            idleFee={station.idleFeeLabel}
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
        </View>

        <View style={{ gap: unit(STATION_DETAILS_LAYOUT.mapContentGap) }}>
          <View
            style={{
              flexDirection: 'row',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: unit(STATION_DETAILS_LAYOUT.cardGap),
            }}
          >
            <StationDetailsSectionHeading
              title="MAP LOCATION"
              fontsLoaded={fontsLoaded}
              unit={unit}
            />
            {station.availableHours ? (
              <AvailableHoursChip
                hours={station.availableHours}
                fontsLoaded={fontsLoaded}
                unit={unit}
              />
            ) : null}
          </View>
          <View style={{ gap: unit(STATION_DETAILS_LAYOUT.mapAddressGap) }}>
           <MapPreview
              pinStation={station.pinStation}
              fontsLoaded={fontsLoaded}
              unit={unit}
              onCheckInMaps={direction.open}
            />
            {station.address ? (
              <Text
                style={{
                  color: STATION_DETAILS_COLORS.infoText,
                  fontFamily: fontsLoaded ? FONT_FAMILIES.secondaryMedium : undefined,
                  fontSize: unit(STATION_DETAILS_LAYOUT.addressFontSize),
                  lineHeight: unit(STATION_DETAILS_LAYOUT.addressLineHeight),
                  textAlign: 'center',
                }}
              >
                {station.address}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={{ gap: unit(STATION_DETAILS_LAYOUT.galleryContentGap) }}>
          <StationDetailsSectionHeading
            title="CHARGERS"
            fontsLoaded={fontsLoaded}
            unit={unit}
          />
          <StationGallery stationId={station.id} unit={unit} imageUrls={station.imageUrls} />
        </View>

        <View style={{ gap: unit(STATION_DETAILS_LAYOUT.ticketGap) }}>
          {sortChargerPointsByAvailability(station.chargers).map((charger) => (
            <ChargerPointCard
              key={charger.id}
              variant="screen"
              charger={charger}
              status={getChargerPointStatus(charger)}
              stationUnderMaintenance={station.status === 'maintenance'}
              fontsLoaded={fontsLoaded}
              unit={unit}
              selected={selectedChargerId === charger.id}
              onSelectedChange={(chargerId) =>
                setSelectedChargerId((current) =>
                  current === chargerId ? null : chargerId,
                )
              }
            />
          ))}
        </View>
      </ScrollView>

      <View
        style={{
          paddingHorizontal: unit(STATION_DETAILS_LAYOUT.pageInset),
          paddingTop: unit(STATION_DETAILS_LAYOUT.actionsPaddingTop),
          paddingBottom:
            bottomInset + unit(STATION_DETAILS_LAYOUT.actionsPaddingBottom),
          backgroundColor: STATION_DETAILS_COLORS.background,
        }}
      >
        <View
          style={{
            width: '100%',
            maxWidth: unit(STATION_DETAILS_LAYOUT.contentMaxWidth),
            alignSelf: 'center',
          }}
        >
          <StationActions
            variant="screen"
            disabledReason={station.startChargingDisabledReason}
            fontsLoaded={fontsLoaded}
            unit={unit}
            onStartCharging={() => onStartCharging(station.id)}
            onDirections={direction.open}
            selected={selectedChargerId !== null}
            selectedChargerPointId={selectedChargerId}
          />
        </View>
      </View>

      <DirectionConfirmation
        visible={direction.visible}
        confirming={direction.confirming}
        fontsLoaded={fontsLoaded}
        unit={unit}
        onConfirm={() => void direction.confirm()}
        onCancel={direction.close}
      />
    </>
  );
}

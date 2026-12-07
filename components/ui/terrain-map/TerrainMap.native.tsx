import { StyleSheet } from 'react-native';
import MapView, { UrlTile } from 'react-native-maps';

const TOKEN = process.env.EXPO_PUBLIC_MAPBOX_ACCESS_TOKEN;
// try 'satellite-streets-v12' for the satellite look
const STYLE = 'streets-v12';

export default function TerrainMap() {
    return (
        <MapView
            style={StyleSheet.absoluteFill}
            mapType="none"   // hides the default map so only Mapbox shows
            initialRegion={{
                latitude: 6.11,
                longitude: 125.17,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
            }}
        >
            <UrlTile
                urlTemplate={`https://api.mapbox.com/styles/v1/mapbox/${STYLE}/tiles/256/{z}/{x}/{y}@2x?access_token=${TOKEN}`}
                maximumZ={19}
                flipY={false}
            />
            {/* your station pins go here as <Marker /> */}
        </MapView>
    );
}
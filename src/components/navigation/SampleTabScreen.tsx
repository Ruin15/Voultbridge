import { Text, View } from 'react-native';
import { useResponsiveUnit } from '../../responsiveDesign/responsiveDesign';
import TabScreen from './TabScreen';

export default function SampleTabScreen({
    title,
}: {
    title: 'Sessions' | 'Scan' | 'Inbox' | 'Account';
}) {
    const { unit } = useResponsiveUnit();

    return (
        <TabScreen>
            <View
                className="bg-[#f5f5f5]"
                style={{ flex: 1, paddingTop: unit(64), paddingHorizontal: unit(24) }}
            >
                <Text style={{ color: '#003870', fontSize: unit(28), fontWeight: '600' }}>
                    {title}
                </Text>
            </View>
        </TabScreen>
    );
}
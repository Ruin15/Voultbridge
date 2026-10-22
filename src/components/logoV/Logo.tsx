import { LinearGradient } from "expo-linear-gradient";
import { Image } from "react-native";


type LogoProps = {
    unit: (value: number) => number;
};

export default function Logo({unit}: LogoProps){
    return(
           <LinearGradient
                        colors={['#0178cf', '#012d4d']}
                        style={{
                          width: unit(50),
                          height: unit(50),
                          borderRadius: unit(100),
                          overflow: 'hidden',
                        }}
                      >
                        <Image
                          source={require('/home/repsa/projects/Voultbridge/assets/voltbridge/logo.png')}
                          resizeMode="contain"
                          style={{
                            position: 'absolute',
                            width: unit(80),
                            height: unit(80),
                            left: unit(3),
                            top: unit(-15),
                          }}
                        />
                      </LinearGradient>
    );
}
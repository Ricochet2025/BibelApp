import { Image, View } from "react-native";

const icons = {
  today: require("../../assets/classic-icons/today.png"),
  search: require("../../assets/classic-icons/search.png"),
  chat: require("../../assets/classic-icons/chat.png"),
  bookmark: require("../../assets/classic-icons/bookmark.png"),
  heartFilled: require("../../assets/classic-icons/heart-filled.png"),
  bookmarkFilled: require("../../assets/classic-icons/bookmark-filled.png"),
  heart: require("../../assets/classic-icons/heart.png"),
  book: require("../../assets/classic-icons/book.png"),
  share: require("../../assets/classic-icons/share.png"),
};

export function ClassicIcon({ name, color, size = 22 }: { name: keyof typeof icons | "profile" | "trash"; color: string; size?: number }) {
  if (name === "trash") return <View accessible={false} aria-hidden style={{ width:size,height:size,alignItems:"center",justifyContent:"center" }}>
    <View style={{width:size*.34,height:3,borderWidth:1.6,borderBottomWidth:0,borderTopLeftRadius:2,borderTopRightRadius:2,borderColor:color}}/>
    <View style={{width:size*.87,height:1.8,backgroundColor:color,borderRadius:1}}/>
    <View style={{width:size*.62,height:size*.65,borderWidth:1.6,borderTopWidth:0,borderColor:color,borderBottomLeftRadius:3,borderBottomRightRadius:3,flexDirection:"row",alignItems:"center",justifyContent:"space-evenly"}}>
      {[0,1].map(n=><View key={n} style={{width:1.3,height:size*.34,backgroundColor:color}}/>)}
    </View>
  </View>;
  if (name === "profile") return <View accessible={false} style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
    <View style={{ width: size * 0.39, height: size * 0.39, borderRadius: size, borderWidth: 1.65, borderColor: color }} />
    <View style={{ width: size * 0.8, height: size * 0.45, borderTopLeftRadius: size, borderTopRightRadius: size,
      borderBottomLeftRadius: 2, borderBottomRightRadius: 2, borderWidth: 1.65, borderColor: color, marginTop: 1 }} />
  </View>;
  return <Image accessible={false} source={icons[name]} resizeMode="contain"
    style={{ width: size, height: size, tintColor: color }} />;
}

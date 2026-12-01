import { useLocalSearchParams } from "expo-router";
import ProfileEditor, { fieldLabels, type Field } from "../components/ProfileEditor";

export default function Setting() {
  const { feld } = useLocalSearchParams<{ feld?: string }>();
  return <ProfileEditor field={feld && Object.prototype.hasOwnProperty.call(fieldLabels, feld) ? feld as Field : "textSize"} />;
}

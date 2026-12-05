import { useLocalSearchParams } from "expo-router";
import { BookCatalog } from "../components/BookCatalog";

export default function CatalogScreen() {
  const { interessen } = useLocalSearchParams<{ interessen?: string }>();
  return <BookCatalog preferInterests={interessen === "1"} />;
}

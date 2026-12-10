import { useLocalSearchParams } from "expo-router";
import {isEdition} from "../data/editionNames";
import { BookCatalog } from "../components/BookCatalog";

export default function CatalogScreen() {
  const { interessen,edition } = useLocalSearchParams<{ interessen?: string; edition?:string }>();
  return <BookCatalog initialEdition={isEdition(edition)?edition:undefined} preferInterests={interessen === "1"} />;
}

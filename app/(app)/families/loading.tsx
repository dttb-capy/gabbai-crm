import { FamiliesTableSkeleton } from "@/components/families/families-skeleton"

export default function FamiliesLoading() {
  return (
    <div className="container mx-auto p-6">
      <FamiliesTableSkeleton />
    </div>
  )
}
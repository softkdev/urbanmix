export type FloorPlanViewProps = {
  floorPlanPath: string;
};

export function FloorPlanView({ floorPlanPath }: FloorPlanViewProps) {
  return (
    <div className="max-h-[85vh] max-w-[85vw] overflow-auto">
      <img src={floorPlanPath} className="min-w-[80vw]" loading="lazy" />
    </div>
  );
}

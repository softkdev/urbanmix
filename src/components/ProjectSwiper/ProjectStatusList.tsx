import ProjectStatusItem from './ProjectStatusItem';

type ProjectStatusListProps = {
  statuses: {
    label: string;
    type: string;
    points: number;
    color: string;
  }[];
  totalPoints: number;
};

const ProjectStatusList = ({
  statuses,
  totalPoints,
}: ProjectStatusListProps) => {
  return (
    <>
      {statuses.map((item) => (
        <ProjectStatusItem
          key={item.label}
          points={item.points}
          percentage={Math.ceil(
            +((item.points * 100) / totalPoints).toFixed(2)
          )}
          color={item.color}
          type={item.type}
        />
      ))}
    </>
  );
};

export default ProjectStatusList;

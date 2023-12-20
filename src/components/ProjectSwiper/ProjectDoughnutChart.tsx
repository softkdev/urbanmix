import { useRef, useEffect } from 'react';

import { Chart, ArcElement, DoughnutController } from 'chart.js';

Chart.register(ArcElement, DoughnutController);

type ProjectDoughnutChartProps = {
  data: {
    label: string;
    type: string;
    points: number;
    color: string;
  }[];
  totalPoints: number;
  label: string;
  className?: string;
};

const ProjectDoughnutChart = ({
  data,
  totalPoints,
  label,
  className,
}: ProjectDoughnutChartProps) => {
  const ctxRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const ctx = ctxRef.current;
    let chart: Chart<'doughnut', number[], string> | null = null;
    const sumPoints = data
      .map((item) => item.points)
      .reduce((acc, item) => acc + item, 0);
    const updateData = [
      ...data,
      {
        label: 'Remain',
        type: '',
        points: totalPoints - sumPoints,
        color: '#000',
      },
    ];

    if (ctx) {
      chart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: updateData.map((item) => item.label),
          datasets: [
            {
              label,
              data: updateData.map((item) => item.points),
              backgroundColor: updateData.map((item) => item.color),
            },
          ],
        },
        options: {
          elements: {
            arc: {
              borderColor: 'transparent',
              borderWidth: 0,
            },
          },
        },
      });
    }

    return () => {
      if (chart) {
        chart.destroy();
      }
    };
  }, [data, label, totalPoints]);

  return (
    <div className={className}>
      <canvas ref={ctxRef} />
    </div>
  );
};

export default ProjectDoughnutChart;

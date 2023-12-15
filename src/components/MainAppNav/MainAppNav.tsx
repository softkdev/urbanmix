import { Link } from '@mui/material';
import AppIcon from '@/components/shared/AppIcon/AppIcon';

const MainAppNav = () => {
  const items = [
    { title: 'Portfolio', link: '/portfolio' },
    { title: 'Project', link: '/project' },
    { title: 'Unit', link: '/unit' },
  ];

  return (
    <div className="flex items-center py-5 px-50 bg-black rounded-full">
      <AppIcon name="loop" className="mr-40" />

      <div className="flex items-center gap-40">
        {...items.map((i) => (
          <Link key={i.link} href={i.link} className="font-poppins text-gray">
            {i.title}
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MainAppNav;

import { Link, Typography } from '@mui/material';
import AppIcon from '@/components/shared/AppIcon/AppIcon';
import { useLocation } from 'react-router-dom';

const MainAppNav = () => {
  const items = [
    { title: 'Portfolio', link: '/portfolio' },
    { title: 'Project', link: '/project' },
    { title: 'Unit', link: '/unit' },
  ];

  const location = useLocation();

  return (
    <div className="flex items-center rounded-full bg-black px-50 py-5">
      <AppIcon name="loop" className="mr-40" />

      <div className="flex items-center gap-40">
        {...items.map((i) => (
          <Link
            key={i.link}
            href={i.link}
            className="font-poppins no-underline"
          >
            <Typography
              variant="body2"
              color={location.pathname.includes(i.link) ? 'white' : 'gray'}
              fontWeight={
                location.pathname.includes(i.link) ? 'bold' : undefined
              }
            >
              {i.title}
            </Typography>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default MainAppNav;

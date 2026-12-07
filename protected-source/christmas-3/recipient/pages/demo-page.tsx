import { useNavigate } from 'react-router-dom';
import { Experience } from '../experience.js';
import { SAMPLE_SURPRISE } from '../../data/sample-surprise.js';

/**
 * Public demo experience built from realistic sample content. Served at `/christmas/demo`.
 * @returns the sample experience, with a share button that opens the Creator Studio
 */
export function DemoPage() {
  const navigate = useNavigate();
  return <Experience data={SAMPLE_SURPRISE} onShare={() => navigate('/create')} />;
}

import { IonSpinner } from '@ionic/react';

import './Loader.css';

export const Loader: React.FC = () => {
  return (
    <div className='centro'>
      <IonSpinner />
    </div>
  );
};

export default Loader;

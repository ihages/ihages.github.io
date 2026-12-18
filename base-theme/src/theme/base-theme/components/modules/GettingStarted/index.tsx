import {
  ModuleFields,
  TextField,
  RichTextField,
  ImageField,
} from '@hubspot/cms-components/fields';
import { RichText } from '@hubspot/cms-components';
import logo from '../../../assets/IHlogo.png';
import styles from '../../../styles/getting-started.module.css';

type ComponentProps = {
  fieldValues: {
    logo: {
      src: string;
      alt: string;
      width?: number;
      height?: number;
    };
    headline: string;
  };
  hublParameters: {
    brandColors?: {
      color?: string;
      opacity?: number;
    };
  };
};

export function Component({ fieldValues, hublParameters }: ComponentProps) {
  const { src, alt, width, height } = fieldValues.logo;
  const { brandColors } = hublParameters;

  return (
    <div className={styles.wrapper}>
      <img src={src} alt={alt} width={width} height={height} />
      <h1>{fieldValues.headline}</h1>
      <RichText fieldPath="gettingStarted" />
    </div>
  );
}

const richTextFieldDefaultValue = `
  <div>
    <div>
      <span>
        This is a default value for a page.      
      </span>
    </div>
  </div>
`;

export const fields = (
  <ModuleFields>
    <ImageField
      name="logo"
      label="Logo"
      default={{ src: logo, height: 100, alt: 'HubSpot logo' }}
      resizable={true}
    />
    <TextField
      name="headline"
      label="Headline"
      default="Headline filler text"
    />
    <RichTextField
      name="gettingStarted"
      label="Getting Started"
      default={richTextFieldDefaultValue}
    />
  </ModuleFields>
);

export const meta = {
  label: 'Getting Started with CMS React',
};

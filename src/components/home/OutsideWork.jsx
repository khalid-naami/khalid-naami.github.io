import React from 'react';
import Section from '../common/Section';
import KhalidTravelMap from './KhalidTravelMap';
import { useI18n } from '../../i18n/I18nContext';

function OutsideWork() {
  const { t } = useI18n();
  return (
    <Section
      title={t.home.outsideWork.title}
      subtitle={t.home.outsideWork.subtitle}
      className="md:max-w-[880px]"
    >
      <div className="flex-none rounded-sm text-center mx-auto text-lg p-2 mb-4">
        <KhalidTravelMap />
        <p className="text-sm mt-6">
          {t.home.outsideWork.note}
        </p>
      </div>
    </Section>
  );
}

export default OutsideWork; 
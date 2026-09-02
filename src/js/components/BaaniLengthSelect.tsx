'use client';

import React from 'react';
import { useDispatch } from 'react-redux';
import { SimpleSelect } from '@khalisfoundation/sikhi-ui';

import { useAppSelector } from '@/features/store/hooks';
import { setSgBaaniLength } from '@/features/actions';
import { SG_BAANIS, DEFAULT_SG_BAANI_LENGTH } from '@/constants';

const baaniOptions = SG_BAANIS.map((b) => ({ value: String(b.value), label: b.name }));

interface BaaniLengthSelectProps {
  className?: string;
}

// Compact Sundar Gutka baani-length picker shown to the right of the bani
// header in the metadata row. Only banis with multiple versions available
// mount this (see ShabadMeta), so no "single length" guard is needed here.
const BaaniLengthSelect: React.FC<BaaniLengthSelectProps> = ({ className }) => {
  const dispatch = useDispatch();
  const sgBaaniLength = useAppSelector((state) => state.sgBaaniLength);
  const currentBaani = SG_BAANIS.find((b) => b.length === sgBaaniLength);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selected = SG_BAANIS.find((b) => b.value === parseInt(e.target.value, 10));
    dispatch(setSgBaaniLength(selected ? selected.length : DEFAULT_SG_BAANI_LENGTH));
  };

  return (
    <div className={['baani-length-select', className].filter(Boolean).join(' ')}>
      <label className="baani-length-select__label" htmlFor="meta-baani-length">
        Bani length
      </label>
      <SimpleSelect
        id="meta-baani-length"
        aria-label="Bani length"
        variant="bordered"
        selectSize="sm"
        shape="rounded"
        options={baaniOptions}
        value={currentBaani ? String(currentBaani.value) : ''}
        onChange={handleChange}
      />
    </div>
  );
};

export default BaaniLengthSelect;

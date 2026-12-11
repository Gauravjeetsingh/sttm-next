import React from 'react';
import { useDispatch } from 'react-redux';
import { Checkbox } from '@khalisfoundation/sikhi-ui';

import { useAppSelector } from '@/features/store/hooks';
import { toggleNoteSharer } from '@/features/actions';
import { useGetUser } from '@/hooks/use-get-user';
import { useNoteSharers } from '@/hooks/use-verse-notes';
import { VERSE_NOTES_REQUIRE_SIGN_IN } from '@/util/verse-notes-api';
import type { IUser } from '@/types/user';

// The Meanings setting for notes other readers share: one tick per person,
// for whose notes show under the verses. Shows only once someone shares;
// until then there's nothing to choose.
export const SharedNotesSetting: React.FC = () => {
  const dispatch = useDispatch();
  const hiddenSharers = useAppSelector((state) => state.hiddenNoteSharers);
  const { user } = useGetUser<IUser>();
  const sharers = useNoteSharers(!!user || !VERSE_NOTES_REQUIRE_SIGN_IN);

  if (!sharers.length) return null;

  return (
    <section className="meanings-settings__group meanings-settings__shared-notes">
      <h4 className="meanings-settings__heading">Shared notes</h4>
      <p className="meanings-settings__hint">Show notes from</p>
      <div className="meanings-settings__inline">
        {sharers.map((sharer) => (
          <Checkbox
            key={sharer.email}
            label={sharer.name}
            title={sharer.email}
            size="md"
            checked={!hiddenSharers.includes(sharer.email)}
            onChange={() => dispatch(toggleNoteSharer(sharer.email))}
          />
        ))}
      </div>
    </section>
  );
};

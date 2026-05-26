import { connect } from 'react-redux';
import RelatedShabads from './RelatedShabads';
import { IStore } from '@/features/types';

export default connect(
  ({
    larivaar,
    larivaarAssist,
    unicode,
    fontFamily,
    translationLanguages,
    transliterationLanguages,
  }: IStore) => ({
    translationLanguages,
    larivaar,
    larivaarAssist,
    unicode,
    fontFamily,
    transliterationLanguages,
  })
)(RelatedShabads);

// components/word/index.js

// 導入所有組件
import WordCard, { SimpleWordCard, CompactWordCard, ListWordCard } from './WordCard'
import WordList from './WordList'
import WordDetail from './WordDetail'
import WordSearchBar, { CompactWordSearchBar } from './WordSearchBar'
import PopularWordsList, { CompactPopularWordsList, GridPopularWordsList } from './PopularWordsList'
import RecentWordsList, { CompactRecentWordsList, TimelineRecentWordsList } from './RecentWordsList'

// 主要單字組件
export { default as WordCard } from './WordCard'
export { SimpleWordCard, CompactWordCard, ListWordCard } from './WordCard'

export { default as WordList } from './WordList'

export { default as WordDetail } from './WordDetail'

export { default as WordSearchBar } from './WordSearchBar'
export { CompactWordSearchBar } from './WordSearchBar'

export { default as PopularWordsList } from './PopularWordsList'
export { CompactPopularWordsList, GridPopularWordsList } from './PopularWordsList'

export { default as RecentWordsList } from './RecentWordsList'
export { CompactRecentWordsList, TimelineRecentWordsList } from './RecentWordsList'

// 組件組合
export const WordComponents = {
  WordCard,
  SimpleWordCard,
  CompactWordCard,
  ListWordCard,
  WordList,
  WordDetail,
  WordSearchBar,
  CompactWordSearchBar,
  PopularWordsList,
  CompactPopularWordsList,
  GridPopularWordsList,
  RecentWordsList,
  CompactRecentWordsList,
  TimelineRecentWordsList
}

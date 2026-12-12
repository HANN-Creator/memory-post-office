import { createContext, useContext } from 'react';

const ignore = () => {};
export const QuestionMistakeContext = createContext<() => void>(ignore);
export const useQuestionMistake = () => useContext(QuestionMistakeContext);

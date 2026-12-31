import type { Lesson } from './kit';
import { lessonsA } from './a';
import { lessonsB } from './b';
import { lessonsC } from './c';

export const LESSONS: Record<string, Lesson> = { ...lessonsA, ...lessonsB, ...lessonsC };

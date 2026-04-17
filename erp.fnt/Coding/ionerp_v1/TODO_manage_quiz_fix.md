# TODO: Fix Manage Quiz Compilation Errors

## Steps:
1. [x] Add `QuizQuestionOption` interface to `src/types/ems/quiz.ts`
2. [x] Update `QuizQuestionsPage.tsx` import and types (now valid)
3. [x] Fix `ManageQuizPage.tsx`: 
   - Change state types to `{value: string, label: string}[]`
   - Fix `getCourses` call to pass 1 param `service.getCourses(Number(selectedBatch))`
   - Update select options to use `value`/`label`
   - Remove unused imports `useCallback`, `useRef`
   - Fix `.then()` typing
4. [x] Fix `manageQuizService.ts` ESLint: add getCurriculums to return, remove stub function
5. [ ] Verify compilation with `npm run dev`
6. [ ] Test dropdown functionality and quiz pages

**Current progress: Completed step 4. Now verify compilation (step 5)**


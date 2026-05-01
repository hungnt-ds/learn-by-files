/**
 * Danh sách các loại câu hỏi được hỗ trợ.
 */
export type QuestionType =
  | "Multiple Choice"
  | "Checkbox"
  | "Fill-in-the-Blank"
  | "Open-Ended"
  | "Poll"
  | "Draw";

/**
 * Interface đại diện cho một câu hỏi trong hệ thống bài tập,
 * ánh xạ chính xác từ cấu trúc tệp Excel.
 */
export interface IExerciseQuestion {
  /**
   * Text of the question (required)
   */
  questionText: string;

  /**
   * Question Type (default is Multiple Choice)
   */
  questionType: QuestionType;

  /**
   * Text for option 1 (required in all cases except open-ended & draw questions)
   */
  option1?: string;

  /**
   * Text for option 2 (required in all cases except open-ended & draw questions)
   */
  option2?: string;

  /**
   * Text for option 3 (optional)
   */
  option3?: string;

  /**
   * Text for option 4 (optional)
   */
  option4?: string;

  /**
   * Text for option 5 (optional)
   */
  option5?: string;

  /**
   * The correct option choice (between 1-5).
   * For Checkbox, use comma-separated values (e.g., "1,2,3").
   * Leave blank for "Open-Ended", "Poll", "Draw" and "Fill-in-the-Blank".
   */
  correctAnswer?: string;

  /**
   * Time in seconds (optional, default value is 30 seconds)
   */
  timeInSeconds?: number;

  /**
   * Link of the image (optional)
   */
  imageLink?: string;

  /**
   * Explanation for the answer (optional)
   */
  answerExplanation?: string;
}

/**
 * Cấu trúc dữ liệu bài tập đầy đủ.
 */
export interface IExerciseData {
  id: string;
  title: string;
  category: string;
  questions: IExerciseQuestion[];
}

/**
 * Discriminated Union cho việc kiểm tra chặt chẽ từng loại câu hỏi.
 */
export type StrictExerciseQuestion =
  | IMultipleChoiceQuestion
  | ICheckboxQuestion
  | IFillInTheBlankQuestion
  | IOpenEndedQuestion
  | IPollQuestion
  | IDrawQuestion;

interface IBaseQuestion {
  questionText: string;
  timeInSeconds?: number;
  imageLink?: string;
  answerExplanation?: string;
}

interface IMultipleChoiceQuestion extends IBaseQuestion {
  questionType: "Multiple Choice";
  option1: string;
  option2: string;
  option3?: string;
  option4?: string;
  option5?: string;
  correctAnswer: string; // 1-5
}

interface ICheckboxQuestion extends IBaseQuestion {
  questionType: "Checkbox";
  option1: string;
  option2: string;
  option3?: string;
  option4?: string;
  option5?: string;
  correctAnswer: string; // e.g., "1,2,3"
}

interface IFillInTheBlankQuestion extends IBaseQuestion {
  questionType: "Fill-in-the-Blank";
  option1: string; // Correct answer variations
  option2?: string;
  option3?: string;
  option4?: string;
  option5?: string;
  correctAnswer?: "";
}

interface IOpenEndedQuestion extends IBaseQuestion {
  questionType: "Open-Ended";
  option1?: string;
  option2?: string;
  option3?: string;
  option4?: string;
  option5?: string;
  correctAnswer?: "";
}

interface IPollQuestion extends IBaseQuestion {
  questionType: "Poll";
  option1: string;
  option2: string;
  option3?: string;
  option4?: string;
  option5?: string;
  correctAnswer?: "";
}

interface IDrawQuestion extends IBaseQuestion {
  questionType: "Draw";
  option1?: string;
  option2?: string;
  option3?: string;
  option4?: string;
  option5?: string;
  correctAnswer?: "";
}

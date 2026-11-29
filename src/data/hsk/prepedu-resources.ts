import type { HskLevelNumber } from "./types";

export interface PrepEduMockTestItem {
  setNumber: number;
  label: string;
  pdfUrl: string;
  audioUrl: string;
}

export interface PrepEduLevelResource {
  level: HskLevelNumber;
  answerFolderUrl: string;
  tests: PrepEduMockTestItem[];
}

export const PREPEDU_SOURCE_URL = "https://prepedu.com/vi/blog/de-thi-thu-hsk";

export const PREPEDU_HSK_RESOURCES: Record<HskLevelNumber, PrepEduLevelResource> = {
  1: {
    level: 1,
    answerFolderUrl: "https://drive.google.com/drive/folders/1snwTorYz2u5qPtFssL4JtTmcQ6ftfQ5y?usp=drive_link",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1",
        pdfUrl: "https://drive.google.com/file/d/1ph6KgZmdUC9SVINgK-g6ATgviTdbr6we/view?usp=sharing",
        audioUrl: "https://drive.google.com/file/d/1kG8c17eX0DWTEsLlItf2eqONqdJA-W1u/view?usp=drive_link",
      },
      {
        setNumber: 2,
        label: "Đề 2",
        pdfUrl: "https://drive.google.com/file/d/16EWIzBmZKx0UyEMUDAD3x4gZmrtAkwuR/view?usp=sharing",
        audioUrl: "https://drive.google.com/file/d/1qjsbbZermOJSfX9LVT9XQ2Uf8LQ551T7/view?usp=drive_link",
      },
      {
        setNumber: 3,
        label: "Đề 3",
        pdfUrl: "https://drive.google.com/file/d/1wNC21Gww368x61Sqd57LM_uDtNnIroIP/view?usp=sharing",
        audioUrl: "https://drive.google.com/file/d/1sc8GnJwl4rFtumLtD9BSTdRLrJiPJwKM/view?usp=drive_link",
      },
      {
        setNumber: 4,
        label: "Đề 4",
        pdfUrl: "https://drive.google.com/file/d/1R0zN1i-aJ4DDIv2bvPg2v88gCnWMsF7r/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1cr--FIo39rSfVOx1PtaCec2tEVFRskjy/view?usp=drive_link",
      },
      {
        setNumber: 5,
        label: "Đề 5",
        pdfUrl: "https://drive.google.com/file/d/1TB9OSWB_lM8cWaCymldhqbX4mb6v4ezJ/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/17WfBvdq_A8Fc4Whu5zGyiNlIVw-_2pUt/view?usp=drive_link",
      },
    ],
  },
  2: {
    level: 2,
    answerFolderUrl: "https://drive.google.com/drive/folders/1o28i9pzBc0qCIpDCQnt8DFJRgXub42X2?usp=sharing",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1",
        pdfUrl: "https://drive.google.com/file/d/19ETX38wlngtCHYki3T0dsXhXvnSWDRTq/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/17iw0BC1HM3VLjzYUSxnMHDuWb5cLA2gs/view?usp=drive_link",
      },
      {
        setNumber: 2,
        label: "Đề 2",
        pdfUrl: "https://drive.google.com/file/d/1zO_bamwsROhCGoa8vVg9BbnlMEbsWCHU/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1Jj0vw9mWXXdEdipaHV5zf3T3o1WCjNyh/view?usp=drive_link",
      },
      {
        setNumber: 3,
        label: "Đề 3",
        pdfUrl: "https://drive.google.com/file/d/1THB9HJkfrL8lNTeOy42RbMdnb4Ic40Or/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/19OEd5iH48DngHj9vgYxwdjWD-OK9LsDd/view?usp=drive_link",
      },
      {
        setNumber: 4,
        label: "Đề 4",
        pdfUrl: "https://drive.google.com/file/d/1oHccDh0Pir2Y9Md6_Q9Md0rJyU6LTI2R/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1eJDUJ7JfQrOfjKHsUWMp8LdR4y4KGCLF/view?usp=drive_link",
      },
      {
        setNumber: 5,
        label: "Đề 5",
        pdfUrl: "https://drive.google.com/file/d/1hw4r08cceuwP_nGhtNVkzfqPo-a3PEMG/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/16rgfQ2Dby2Sx2n11dUJO_B99FU4CCXIP/view?usp=drive_link",
      },
    ],
  },
  3: {
    level: 3,
    answerFolderUrl: "https://drive.google.com/drive/folders/1gjjiL0eZsbmJwqJr1cqI8lAw34A8PYaJ?usp=drive_link",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1",
        pdfUrl: "https://drive.google.com/file/d/1x8yKfaxZAWlml-QBbmRulOLktMUQrdID/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/12ExcRj3TcSxiOTZNoWpBRuJhJGNdUZKf/view?usp=drive_link",
      },
      {
        setNumber: 2,
        label: "Đề 2",
        pdfUrl: "https://drive.google.com/file/d/1VGW0aWuILh-FkWRhwNDR1ubN2mfSjVMw/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1-nH1zWMGwZO8kCSowmBrRXHxoYulpzQq/view?usp=drive_link",
      },
      {
        setNumber: 3,
        label: "Đề 3",
        pdfUrl: "https://drive.google.com/file/d/1YldxuAPa8C0mnUIeAbW41wuy_E_0oGVC/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1LcyFUre36vDQYdZ6ugTuJ0fyiQ49RTQc/view?usp=drive_link",
      },
      {
        setNumber: 4,
        label: "Đề 4",
        pdfUrl: "https://drive.google.com/file/d/1k-Wjy9uCQ7YEggjAnOkzRVweE81pttoj/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1hZX-7iHIUfFhloJaNXDpPS_V2SgPcjSw/view?usp=drive_link",
      },
      {
        setNumber: 5,
        label: "Đề 5",
        pdfUrl: "https://drive.google.com/file/d/12lHiQQ9w6qVjl_cH-54DeivD5cjgIfYt/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/141rXs8L-Hy-THykNq3k25ZimGTPOTxgl/view?usp=drive_link",
      },
    ],
  },
  4: {
    level: 4,
    answerFolderUrl: "https://drive.google.com/drive/folders/16vsVOhMzEpjc0KLSpvpBCqrS47Yw4T9p?usp=drive_link",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1",
        pdfUrl: "https://drive.google.com/file/d/10iIyyOHcTJM5SpSwRjIcgWVrsxoR9YZi/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1RMmNv9sTZTG5tDTMudS1A0SUMT4fyjuM/view?usp=drive_link",
      },
      {
        setNumber: 2,
        label: "Đề 2",
        pdfUrl: "https://drive.google.com/file/d/1ZeP4VdBjoSXTTKAXtNuxaMdvkaYTV9hs/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1-ZZvF-Yso92TMc0pfgWqFDWvIEeYbG3V/view?usp=drive_link",
      },
      {
        setNumber: 3,
        label: "Đề 3",
        pdfUrl: "https://drive.google.com/file/d/1oXJL0RSIVuX8qyqPtKXhRnorCU1NUrRr/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1qNdcZVsk67zJh8RIlGxMJYQh7eNbFqPV/view?usp=drive_link",
      },
      {
        setNumber: 4,
        label: "Đề 4",
        pdfUrl: "https://drive.google.com/file/d/1MarNIbOCUavhA4jUt2lsTsrxiSo8MbBl/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1YOm3RmrlDrp8B88gX8XR59l28TfFIsOP/view?usp=drive_link",
      },
      {
        setNumber: 5,
        label: "Đề 5",
        pdfUrl: "https://drive.google.com/file/d/1w1jvP2yr6j9ctvZZxesMLlH2KJRfs-5Q/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/14rMz82-84gSDDa-oVTUqK8FrhwNiHrYs/view?usp=drive_link",
      },
    ],
  },
  5: {
    level: 5,
    answerFolderUrl: "https://drive.google.com/drive/folders/1EpDvVeM6URYupfGq7WWoPoYM72CCn3tX?usp=drive_link",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1",
        pdfUrl: "https://drive.google.com/file/d/1VWST2-A57HjX9gMkdxgyfzxTMwD5csm5/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1HDe-RdHgmBLlYQkfnwIDVZjnaSPZwZ_6/view?usp=drive_link",
      },
      {
        setNumber: 2,
        label: "Đề 2",
        pdfUrl: "https://drive.google.com/file/d/133JqNjnKNi5adhYHTtAlbKKexpSx3K1a/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1oJVZvXuLQOPfptyfRB6yDVatcCYrCxkg/view?usp=drive_link",
      },
      {
        setNumber: 3,
        label: "Đề 3",
        pdfUrl: "https://drive.google.com/file/d/1vcAzimhfJTvpaVMPlojzKh57T9yeWJ-i/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1U3F0XNaWspLzoF5imjMWnsA2Wbw0EQWd/view?usp=drive_link",
      },
      {
        setNumber: 4,
        label: "Đề 4",
        pdfUrl: "https://drive.google.com/file/d/1duhe96agjNpRIrDP0BDY53Imof7dDnHe/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1gm3qlhmbVxe8Mk8mnEAzYG81aQoFBiEg/view?usp=drive_link",
      },
      {
        setNumber: 5,
        label: "Đề 5",
        pdfUrl: "https://drive.google.com/file/d/1m5XQ4rOCWITZI7l3YRN_d6WonjD78U5d/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/14yNKjK2Bp502ZNkOjxJ7Xd5ytX5qU5h8/view?usp=drive_link",
      },
    ],
  },
  6: {
    level: 6,
    answerFolderUrl: "https://drive.google.com/drive/folders/1VFBDbly0_JGz8dDrR3RMhLKzIQ3j-vDh?usp=drive_link",
    tests: [
      {
        setNumber: 1,
        label: "Đề 1",
        pdfUrl: "https://drive.google.com/file/d/1sljB4kwUc9ELoG4yY0hQ-H2zuHgBKz5s/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1AF-XcmBt5YyUNRPeJsftQR3jFl4T22gh/view?usp=drive_link",
      },
      {
        setNumber: 2,
        label: "Đề 2",
        pdfUrl: "https://drive.google.com/file/d/1dI8nM86HL3dxMMPeADn69a8FF03DuA4O/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1DMHMqdu-rhR-yFzUtEAyRoy0R-HjT3Hw/view?usp=drive_link",
      },
      {
        setNumber: 3,
        label: "Đề 3",
        pdfUrl: "https://drive.google.com/file/d/1GvT3zXaokoRP_VHkLq6Ktn16EyUrD6CT/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1DziZIZI5QNj4u6xZpgi3eyRqqGfUzVA6/view?usp=drive_link",
      },
      {
        setNumber: 4,
        label: "Đề 4",
        pdfUrl: "https://drive.google.com/file/d/1KPpY2xkg3Kd5Ja-S9ZqkQD_3DG3dbO7T/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1pGYxw4xPZQYk1h3QzoWKkciloAwYA8hH/view?usp=drive_link",
      },
      {
        setNumber: 5,
        label: "Đề 5",
        pdfUrl: "https://drive.google.com/file/d/1YzIQcadqfe9v869b5WTJSmgO0mOoa6_D/view?usp=drive_link",
        audioUrl: "https://drive.google.com/file/d/1nNVZW4ECGYduQQfI6Xsz3zas6ZY5ratW/view?usp=drive_link",
      },
    ],
  },
};

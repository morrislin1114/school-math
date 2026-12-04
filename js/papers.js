// Official 106–115 math booklets published by 心測中心.
// The ids point at the center's public Google Drive files. This site does not store the PDFs.
export const PAPERS = [
  { year: 115, exam: "1G-grfVw1NldMD3TRG-7Lco-yOuaoTKoK", key: "1fxfOLQPMdCEMSuziD1qsQZg3vVOGt8df" },
  { year: 114, exam: "1c2AGC67Bq344EdGSZkO9SZhrY50hHTJx", key: "175hz0lHG4GTDNxYet9lrRDu0lmC_G08o" },
  { year: 113, exam: "1MXfrOI_4KyxF6A-2NNd_J_eIuo3Epa46", key: "1cWlogP9FBRX1eD5kjgVDP2_6f8VCLSB4" },
  { year: 112, exam: "1im3JF0E8d8RC__Z8MW9MQXCuonjPN3f_", key: "1OT5r0que_0bXSy0kwLEOEJMssce2OnL0" },
  { year: 111, exam: "15GDoX37pXdUsluIw79o2bkhgfiL1HxCG", key: "1IeMHI4BmTpC_2Oc1lQ1Qj6XWHDf9qwGd" },
  { year: 110, exam: "1sKc4iLzr8WlbbxMA83Y0NNryYv9rqHiG", key: "1z7jBxC9t24e2Y3WK71XxWe0JOjJRLcNW" },
  { year: 109, exam: "1jZJWQoO6mQZ_vWMmBcpJMC7bHdXIiJf0", key: "1zj_iw_7T3M6BgmGZkFOIIGNghr02dWPk" },
  { year: 108, exam: "1ouI9tIEJETAGqzh4V1OwB1t83ouA-CaH", key: "1M5ObFB8NhhzocLtxc11O2VREq_h1-YBb" },
  { year: 107, exam: "1331V76tWuKofLTQ2Lx4U_pEJ6ZR4SG0J", key: "1XigR8bMEJoG6lwe8yhsbKpHn3MHfUSeY" },
  { year: 106, exam: "10JGzIlDxgOyUmcVZVn3E5os8trXbcorr", key: "1SDrO_xG9MG6Kmcg1H9ibY_NM410de9VF" },
];

export function paperByYear(year) {
  return PAPERS.find((paper) => paper.year === year) || PAPERS[0];
}

export function driveFile(id, mode) {
  return `https://drive.google.com/file/d/${id}/${mode}`;
}

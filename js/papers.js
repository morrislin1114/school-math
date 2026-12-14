// Official 106–115 booklets published by 心測中心.
// The ids point at the center's public Google Drive files. This site does not store the PDFs.
export const SUBJECTS = [
  { id: "math", name: "數學", nav: "數學歷屆試題" },
  { id: "chinese", name: "國文", nav: "國文歷屆試題" },
  { id: "english", name: "英文", nav: "英文歷屆試題" },
  { id: "social", name: "社會", nav: "社會歷屆試題" },
  { id: "nature", name: "自然", nav: "自然歷屆試題" },
  { id: "writing", name: "寫作", nav: "寫作歷屆試題" },
];

export const PAPERS = [
  { year: 115, math: "1G-grfVw1NldMD3TRG-7Lco-yOuaoTKoK", chinese: "1FQtq4_a4GTsTKURdzPhDkKmONKRXtTJ9", english: "1pzRZpkZEBg4x7GNTAIrdfGJCxNSKgok-", listen: "1zRjsoyQhLRJfmmHtBJfi5qJa6ND1uVJ6", social: "1ITxBlFhNSIbg1u1C7FrU2ODk951wt-RT", nature: "1ZJNPG9Wz3zuI8UkPGUY50URejxxZYmQ8", writing: "1NceEHPUXT0fZo6UgdCuSdGApQ4embM0t", key: "1fxfOLQPMdCEMSuziD1qsQZg3vVOGt8df" },
  { year: 114, math: "1c2AGC67Bq344EdGSZkO9SZhrY50hHTJx", chinese: "102j8F3hoCvGgMCVP6x6oHN9cCd0R6_Ii", english: "1Or0bC16Jn2hA0uAF2zrryHoY46ywIQjK", listen: "1NQNXowVBpE4N7i790_88YXZ03zt2ktFn", social: "1vFl3qctoBXYcCtWbAqKUqhekIMgV6q-m", nature: "18_lHom7zYhyOoMvxHt4hKJS_CynFOoZ1", writing: "15yGt7NgV0OsYTP8LdYF7BCntfTjZwQ7q", key: "175hz0lHG4GTDNxYet9lrRDu0lmC_G08o" },
  { year: 113, math: "1MXfrOI_4KyxF6A-2NNd_J_eIuo3Epa46", chinese: "1Xr5AwMNQipYZblCEbZadyBvLVcT_8XSv", english: "1ZU8SG-4jdV1DGvPzpgzoi_hhRiD4NT3S", listen: "1iAZySLpGHqKdwyIlriM58ve8vW9aMV0Q", social: "1NJYibw-N2mHZP5lL8-rOhirWv_ZFQNiz", nature: "1lO1_3Iq62BmTHR8m29or7I8VtS8qZdDR", writing: "1fhW7ywN8LoIGGroAMQS5JzqCStKlY2Ux", key: "1cWlogP9FBRX1eD5kjgVDP2_6f8VCLSB4" },
  { year: 112, math: "1im3JF0E8d8RC__Z8MW9MQXCuonjPN3f_", chinese: "1dy9SuFFJro5R8SOIZRbA8ytq2Ol-UnZ9", english: "1SXbjT6B_F8eQh2GZEvB6KmgR0k2lDK8A", listen: "119yW4wSJXxczoMJqGihwXOsu94p8cmXU", social: "1vIVX90btDzk3XnNVfSQv0wRTw2A6omjL", nature: "1Bo87vJFakmGzyUqqjHzTCF-fv75DFgx_", writing: "1EUA2uOUApWOF-rrB91umx2Hi887KQ_3t", key: "1OT5r0que_0bXSy0kwLEOEJMssce2OnL0" },
  { year: 111, math: "15GDoX37pXdUsluIw79o2bkhgfiL1HxCG", chinese: "174XqqVxF7_kIR7aqRaHpDe9m8-YJBFzY", english: "1IyJBtIjySeyVAisE1YiCclYsSldQpHBf", listen: "1EVRfZmxfQQMTQ-2ksTmb1i5sozNM819a", social: "1th-vb5HCBAhIv65OKXY646kHYbyggwQu", nature: "1OiQVdqtDQauNW_qwlCFTWLmcfBHuCjdm", writing: "1AkgLsD9UNsfIhulaXSqMGLKdXoWWPT4P", key: "1IeMHI4BmTpC_2Oc1lQ1Qj6XWHDf9qwGd" },
  { year: 110, math: "1sKc4iLzr8WlbbxMA83Y0NNryYv9rqHiG", chinese: "1z5dk4Ar0QaZT_6dPsu2ZVP8_OBwe6LnS", english: "1jeGXKMm5auA68Z7SGzQo-bXq1opG6Knt", listen: "13skZnxDMUs9pBaubywOrPwbwitzVFW5y", social: "1pBrjHnXMCyTGmZgThvLVBpBlZaQkyU9t", nature: "124Y-9HcPGeNzpQPe6Osl4X7A_xNIT0UA", writing: "1BNnGYauKt4ojl-nI__oJUPvS9-XAxn5a", key: "1z7jBxC9t24e2Y3WK71XxWe0JOjJRLcNW" },
  { year: 109, math: "1jZJWQoO6mQZ_vWMmBcpJMC7bHdXIiJf0", chinese: "1RpB4Y6I7FE2ADaTm-lKQYFLZU8LLjRhx", english: "14uTgONqVcy8uRMe0rgRWr7CRBvkp5TJ1", listen: "", social: "1y_1Sc8yH-iHtS6eBcLOCm_9fnmL2aFjf", nature: "1nDVCh0u-MAApDFlv0kTVhFr_v7VKNVgP", writing: "1ycJSiLZTSTqltZidwaL2of6_q1wUvGS1", key: "1zj_iw_7T3M6BgmGZkFOIIGNghr02dWPk" },
  { year: 108, math: "1ouI9tIEJETAGqzh4V1OwB1t83ouA-CaH", chinese: "1kv7IPubkZqdd4Sm9NJQ4TneXHS4Nj5Qu", english: "1z8bQ38BFxWvXiHr_yxD6pv9UXy8sxW6v", listen: "1C630omQei1JS6Y3ePM3LA1LPk7Yd0cnV", social: "1ZVi5WqoWsZOq83HmVSoiuy4nCxNLD54o", nature: "1BXf0z9hqcmlnefKk1XKLQQp1ec6V1azI", writing: "1hOalLevzC7KOVol8OqQqNZ2QPk0pWWff", key: "1M5ObFB8NhhzocLtxc11O2VREq_h1-YBb" },
  { year: 107, math: "1331V76tWuKofLTQ2Lx4U_pEJ6ZR4SG0J", chinese: "1o9HsmNT7ydexWB8IhdEeOJ47MEaSN6jq", english: "1ToSEBw4hLa4GGonGdUUf70Dibg4juSDw", listen: "1096OHyvKv8NYOJQeIA-c_utM0jHzNZfI", social: "13zTtdH_y-6OR5RDSvMfEKDSRyZe-pqPU", nature: "1liuOGMSy_z_57Gbu9psuWPxQw_8oAt32", writing: "1IvOzDGWeI3jNXhG1EjvJFSDmQrt1dX0_", key: "1XigR8bMEJoG6lwe8yhsbKpHn3MHfUSeY" },
  { year: 106, math: "10JGzIlDxgOyUmcVZVn3E5os8trXbcorr", chinese: "1lkJulMy3LDaPetCw2kV0eU1K1uiK2Uqv", english: "1hbGHVdkMmiWxIZL1c5OTO9RUUZPgMUjB", listen: "1R-YtM-r-uEKOOztWQNSREsMqnWFX25ws", social: "1a2FJG15x_aFlDwJEe377et0cau-yYKK-", nature: "1nKOX2Y_Lc97oRP0CNdibx3sdWo4zWj2s", writing: "1ZUgFgSATej3dr-1SgKDRtjdmB8BJNYqD", key: "1SDrO_xG9MG6Kmcg1H9ibY_NM410de9VF" },
];

export function subjectById(id) {
  return SUBJECTS.find((item) => item.id === id) || SUBJECTS[0];
}

export function paperByYear(year) {
  return PAPERS.find((paper) => paper.year === year) || PAPERS[0];
}

export function paperFile(paper, subject, doc) {
  if (doc === "key") return paper.key;
  if (subject === "english" && doc === "listen") return paper.listen || "";
  return paper[subject] || "";
}

export function driveFile(id, mode) {
  return `https://drive.google.com/file/d/${id}/${mode}`;
}

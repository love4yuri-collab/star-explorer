/**
 * Offline Bright Star, Constellation, DSO, Location & Equipment Catalog
 * J2000 equatorial coordinates (RA in hours, Dec in degrees), visual magnitudes, B-V tints
 * Localized for Korean stargazers and Milky Way photographers.
 */

export const STARS = [
  // Canis Major (큰개자리)
  { id: 'sirius', name: '시리우스', en: 'Sirius', bayer: 'α CMa', ra: 6.7525, dec: -16.7161, mag: -1.46, color: '#cfe4ff', tip: '밤하늘에서 가장 밝은 항성. 겨울철 대삼각형의 한 꼭짓점입니다.' },
  { id: 'adhara', name: '아다라', en: 'Adhara', bayer: 'ε CMa', ra: 6.9771, dec: -28.9721, mag: 1.50, color: '#bfd8ff' },
  { id: 'wezen', name: '웨젠', en: 'Wezen', bayer: 'δ CMa', ra: 7.1398, dec: -26.3932, mag: 1.83, color: '#fff1cc' },
  { id: 'mirzam', name: '미르잠', en: 'Mirzam', bayer: 'β CMa', ra: 6.3783, dec: -17.9559, mag: 1.98, color: '#bfd8ff' },
  { id: 'aludra', name: '알루드라', en: 'Aludra', bayer: 'η CMa', ra: 7.4016, dec: -29.3031, mag: 2.45, color: '#cfe4ff' },
  { id: 'muliphein', name: '물리페인', en: 'Muliphein', bayer: 'γ CMa', ra: 7.0626, dec: -15.6333, mag: 4.11, color: '#cfe4ff' },

  // Orion (오리온자리)
  { id: 'betelgeuse', name: '베텔게우스', en: 'Betelgeuse', bayer: 'α Ori', ra: 5.9195, dec: 7.4071, mag: 0.42, color: '#ffae70', tip: '붉은 초거성으로 오리온의 오른쪽 어깨를 이룹니다.' },
  { id: 'rigel', name: '리겔', en: 'Rigel', bayer: 'β Ori', ra: 5.2423, dec: -8.2016, mag: 0.13, color: '#c4dcff', tip: '청백색 초거성으로 오리온자리에서 가장 밝게 빛납니다.' },
  { id: 'bellatrix', name: '벨라트릭스', en: 'Bellatrix', bayer: 'γ Ori', ra: 5.4188, dec: 6.3497, mag: 1.64, color: '#c8e0ff' },
  { id: 'alnilam', name: '알닐람', en: 'Alnilam', bayer: 'ε Ori', ra: 5.6036, dec: -1.2019, mag: 1.69, color: '#c2dbff' },
  { id: 'alnitak', name: '알니탁', en: 'Alnitak', bayer: 'ζ Ori', ra: 5.6793, dec: -1.9426, mag: 1.77, color: '#c2dbff' },
  { id: 'mintaka', name: '민타카', en: 'Mintaka', bayer: 'δ Ori', ra: 5.5334, dec: -0.2991, mag: 2.23, color: '#c8e0ff' },
  { id: 'saiph', name: '사이프', en: 'Saiph', bayer: 'κ Ori', ra: 5.7959, dec: -9.6696, mag: 2.09, color: '#c4dcff' },
  { id: 'meissa', name: '메이사', en: 'Meissa', bayer: 'λ Ori', ra: 5.5856, dec: 9.9342, mag: 3.39, color: '#c8e0ff' },

  // Canis Minor (작은개자리)
  { id: 'procyon', name: '프로키온', en: 'Procyon', bayer: 'α CMi', ra: 7.6550, dec: 5.2250, mag: 0.34, color: '#fff3d6', tip: '시리우스·베텔게우스와 함께 겨울철 대삼각형을 이룹니다.' },
  { id: 'gomeisa', name: '고메이사', en: 'Gomeisa', bayer: 'β CMi', ra: 7.4525, dec: 8.2893, mag: 2.89, color: '#d4e6ff' },

  // Taurus (황소자리)
  { id: 'aldebaran', name: '알데바란', en: 'Aldebaran', bayer: 'α Tau', ra: 4.5987, dec: 16.5093, mag: 0.86, color: '#ffbd80', tip: '주황빛 거성. 히아데스 성단 앞쪽에서 황소의 눈을 이룹니다.' },
  { id: 'elnath', name: '엘나스', en: 'Elnath', bayer: 'β Tau', ra: 5.4382, dec: 28.6075, mag: 1.65, color: '#d0e4ff' },
  { id: 'zetaTau', name: '티엔관', en: 'Tianguan', bayer: 'ζ Tau', ra: 5.6274, dec: 21.1425, mag: 3.00, color: '#cde2ff' },
  { id: 'gammaTau', name: '프리마 히아둠', en: 'Hyadum I', bayer: 'γ Tau', ra: 4.3299, dec: 15.6276, mag: 3.65, color: '#ffe2b0' },
  { id: 'epsilonTau', name: '아인', en: 'Ain', bayer: 'ε Tau', ra: 4.4769, dec: 19.1804, mag: 3.53, color: '#ffdca8' },
  { id: 'lambdaTau', name: '람다 타우리', en: 'λ Tau', bayer: 'λ Tau', ra: 4.0112, dec: 12.4903, mag: 3.47, color: '#cfe4ff' },

  // Auriga (마차부자리)
  { id: 'capella', name: '카펠라', en: 'Capella', bayer: 'α Aur', ra: 5.2782, dec: 45.9980, mag: 0.08, color: '#fff0b8', tip: '겨울 밤하늘 북쪽 높게 빛나는 노란 쌍성입니다.' },
  { id: 'menkalinan', name: '멘칼리난', en: 'Menkalinan', bayer: 'β Aur', ra: 5.9921, dec: 44.9474, mag: 1.90, color: '#e8f1ff' },
  { id: 'mahasim', name: '마하심', en: 'Mahasim', bayer: 'θ Aur', ra: 5.9955, dec: 37.2126, mag: 2.62, color: '#e4eeff' },
  { id: 'hassaleh', name: '하살레', en: 'Hassaleh', bayer: 'ι Aur', ra: 4.9499, dec: 33.1661, mag: 2.69, color: '#ffc990' },
  { id: 'almaaz', name: '알마즈', en: 'Almaaz', bayer: 'ε Aur', ra: 5.0329, dec: 43.8233, mag: 2.99, color: '#fff0cc' },

  // Gemini (쌍둥이자리)
  { id: 'pollux', name: '폴룩스', en: 'Pollux', bayer: 'β Gem', ra: 7.7553, dec: 28.0262, mag: 1.14, color: '#ffd29a', tip: '쌍둥이자리에서 가장 밝은 주황빛 거성입니다.' },
  { id: 'castor', name: '카스토르', en: 'Castor', bayer: 'α Gem', ra: 7.5767, dec: 31.8883, mag: 1.58, color: '#e6f0ff', tip: '육안으로 하나처럼 보이는 6중성계입니다.' },
  { id: 'alhena', name: '알헤나', en: 'Alhena', bayer: 'γ Gem', ra: 6.6285, dec: 16.3993, mag: 1.93, color: '#edf3ff' },
  { id: 'wasat', name: '와사트', en: 'Wasat', bayer: 'δ Gem', ra: 7.3354, dec: 21.9823, mag: 3.53, color: '#fff3d8' },
  { id: 'mebsuta', name: '메브수타', en: 'Mebsuta', bayer: 'ε Gem', ra: 6.7322, dec: 25.1311, mag: 2.98, color: '#ffd89e' },
  { id: 'tejat', name: '테자트', en: 'Tejat', bayer: 'μ Gem', ra: 6.3827, dec: 22.5136, mag: 2.88, color: '#ffb57c' },

  // Ursa Major (큰곰자리 - 북두칠성)
  { id: 'dubhe', name: '두베', en: 'Dubhe', bayer: 'α UMa', ra: 11.0621, dec: 61.7510, mag: 1.79, color: '#ffd59a', tip: '메라크와 이어 5배 연장하면 북극성을 찾을 수 있습니다.' },
  { id: 'merak', name: '메라크', en: 'Merak', bayer: 'β UMa', ra: 11.0307, dec: 56.3824, mag: 2.37, color: '#edf3ff' },
  { id: 'phecda', name: '페크다', en: 'Phecda', bayer: 'γ UMa', ra: 11.8972, dec: 53.6948, mag: 2.44, color: '#eef4ff' },
  { id: 'megrez', name: '메그레즈', en: 'Megrez', bayer: 'δ UMa', ra: 12.2570, dec: 57.0326, mag: 3.31, color: '#eef4ff' },
  { id: 'alioth', name: '알리오트', en: 'Alioth', bayer: 'ε UMa', ra: 12.9005, dec: 55.9598, mag: 1.77, color: '#eef4ff' },
  { id: 'mizar', name: '미자르', en: 'Mizar', bayer: 'ζ UMa', ra: 13.3988, dec: 54.9254, mag: 2.23, color: '#eef4ff', tip: '옆의 알코르와 나란히 보이는 대표적인 안시 이중성입니다.' },
  { id: 'alkaid', name: '알카이도', en: 'Alkaid', bayer: 'η UMa', ra: 13.7923, dec: 49.3133, mag: 1.86, color: '#cbe1ff' },

  // Ursa Minor (작은곰자리 - 북극성)
  { id: 'polaris', name: '북극성', en: 'Polaris', bayer: 'α UMi', ra: 2.5303, dec: 89.2641, mag: 1.98, color: '#fff4d4', tip: '고도가 곧 관측지 위도입니다(서울 약 37.5°). 극축·나침반 보정의 기준별입니다.' },
  { id: 'kochab', name: '코카브', en: 'Kochab', bayer: 'β UMi', ra: 14.8451, dec: 74.1555, mag: 2.08, color: '#ffc987' },
  { id: 'pherkad', name: '페르카드', en: 'Pherkad', bayer: 'γ UMi', ra: 15.3455, dec: 71.8340, mag: 3.05, color: '#edf3ff' },
  { id: 'yildun', name: '일둔', en: 'Yildun', bayer: 'δ UMi', ra: 17.5369, dec: 86.5864, mag: 4.35, color: '#edf3ff' },
  { id: 'epsilonUMi', name: 'ε UMi', en: 'ε UMi', bayer: 'ε UMi', ra: 16.7662, dec: 82.0373, mag: 4.21, color: '#ffe8bd' },
  { id: 'zetaUMi', name: 'ζ UMi', en: 'ζ UMi', bayer: 'ζ UMi', ra: 15.7343, dec: 77.7945, mag: 4.29, color: '#eef4ff' },
  { id: 'etaUMi', name: 'η UMi', en: 'η UMi', bayer: 'η UMi', ra: 16.2918, dec: 75.7553, mag: 4.95, color: '#fff6de' },

  // Cassiopeia (카시오페이아자리)
  { id: 'caph', name: '카프', en: 'Caph', bayer: 'β Cas', ra: 0.1529, dec: 59.1498, mag: 2.27, color: '#fff6db' },
  { id: 'schedar', name: '셰다르', en: 'Schedar', bayer: 'α Cas', ra: 0.6751, dec: 56.5373, mag: 2.23, color: '#ffd399' },
  { id: 'gammaCas', name: '감마 Cas', en: 'Navi', bayer: 'γ Cas', ra: 0.9451, dec: 60.7167, mag: 2.47, color: '#c4dcff' },
  { id: 'ruchbah', name: '루크바', en: 'Ruchbah', bayer: 'δ Cas', ra: 1.4303, dec: 60.2353, mag: 2.68, color: '#eef4ff' },
  { id: 'segin', name: '세긴', en: 'Segin', bayer: 'ε Cas', ra: 1.9066, dec: 63.6701, mag: 3.38, color: '#c8e0ff' },

  // Cepheus (세페우스자리)
  { id: 'alderamin', name: '알데라민', en: 'Alderamin', bayer: 'α Cep', ra: 21.3096, dec: 62.5856, mag: 2.44, color: '#f2f6ff' },
  { id: 'alfirk', name: '알피르크', en: 'Alfirk', bayer: 'β Cep', ra: 21.4775, dec: 70.5607, mag: 3.23, color: '#c8e0ff' },
  { id: 'errai', name: '에라이', en: 'Errai', bayer: 'γ Cep', ra: 23.6556, dec: 77.6323, mag: 3.21, color: '#ffd69e' },
  { id: 'zetaCep', name: 'ζ Cep', en: 'ζ Cep', bayer: 'ζ Cep', ra: 22.1810, dec: 58.2013, mag: 3.35, color: '#ffbf82' },
  { id: 'iotaCep', name: 'ι Cep', en: 'ι Cep', bayer: 'ι Cep', ra: 22.8278, dec: 66.2004, mag: 3.52, color: '#ffd29a' },

  // Summer Triangle: Cygnus, Lyra, Aquila
  { id: 'deneb', name: '데네브', en: 'Deneb', bayer: 'α Cyg', ra: 20.6905, dec: 45.2803, mag: 1.25, color: '#e6f0ff', tip: '여름철 대삼각형 꼭짓점이자 백조의 꼬리. 주변이 가을 은하수 명소입니다.' },
  { id: 'sadr', name: '사드르', en: 'Sadr', bayer: 'γ Cyg', ra: 20.3705, dec: 40.2567, mag: 2.20, color: '#fff3d4' },
  { id: 'albireo', name: '알비레오', en: 'Albireo', bayer: 'β Cyg', ra: 19.5120, dec: 27.9597, mag: 3.08, color: '#ffd89e', tip: '쌍안경·망원경으로 보면 금색과 파란색 이중성으로 보입니다.' },
  { id: 'gienahCyg', name: '기에나', en: 'Gienah', bayer: 'ε Cyg', ra: 20.7702, dec: 33.9703, mag: 2.46, color: '#ffd499' },
  { id: 'deltaCyg', name: '파와리스', en: 'Fawaris', bayer: 'δ Cyg', ra: 19.7496, dec: 45.1308, mag: 2.87, color: '#e2edff' },

  { id: 'vega', name: '베가(직녀성)', en: 'Vega', bayer: 'α Lyr', ra: 18.6156, dec: 38.7837, mag: 0.03, color: '#dceaff', tip: '여름 밤하늘 천정 부근에서 가장 밝게 빛나는 별입니다.' },
  { id: 'sheliak', name: '셸리아크', en: 'Sheliak', bayer: 'β Lyr', ra: 18.8347, dec: 33.3627, mag: 3.45, color: '#d8e7ff' },
  { id: 'sulafat', name: '술라파트', en: 'Sulafat', bayer: 'γ Lyr', ra: 18.9822, dec: 32.6896, mag: 3.24, color: '#d8e7ff' },
  { id: 'delta2Lyr', name: 'δ Lyr', en: 'δ² Lyr', bayer: 'δ² Lyr', ra: 18.9084, dec: 36.8986, mag: 4.30, color: '#ffac72' },
  { id: 'zetaLyr', name: 'ζ Lyr', en: 'ζ Lyr', bayer: 'ζ Lyr', ra: 18.7463, dec: 37.6051, mag: 4.36, color: '#f2f6ff' },

  { id: 'altair', name: '알타이르(견우성)', en: 'Altair', bayer: 'α Aql', ra: 19.8464, dec: 8.8683, mag: 0.77, color: '#eff5ff', tip: '여름철 대삼각형의 남쪽 꼭짓점으로 은하수 동쪽 가장자리에 있습니다.' },
  { id: 'tarazed', name: '타라제드', en: 'Tarazed', bayer: 'γ Aql', ra: 19.7710, dec: 10.6133, mag: 2.72, color: '#ffc280' },
  { id: 'alshain', name: '알샤인', en: 'Alshain', bayer: 'β Aql', ra: 19.9219, dec: 6.4068, mag: 3.71, color: '#ffebbf' },
  { id: 'zetaAql', name: '오카브', en: 'Okab', bayer: 'ζ Aql', ra: 19.0902, dec: 13.8635, mag: 2.99, color: '#dceaff' },
  { id: 'lambdaAql', name: 'λ Aql', en: 'λ Aql', bayer: 'λ Aql', ra: 19.1041, dec: -4.8825, mag: 3.43, color: '#dceaff' },

  // Scorpius (전갈자리 - Milky Way Core neighbor!)
  { id: 'antares', name: '안타레스', en: 'Antares', bayer: 'α Sco', ra: 16.4901, dec: -26.4320, mag: 0.96, color: '#ff8a5b', tip: '화성의 라이벌이라 불리는 붉은 초거성. 은하수 중심부 촬영의 최고 랜드마크입니다.' },
  { id: 'shaula', name: '샤울라', en: 'Shaula', bayer: 'λ Sco', ra: 17.5601, dec: -37.1038, mag: 1.63, color: '#c4dcff', tip: '전갈의 독침 끝으로 은하수 중심부 바로 아래쪽입니다.' },
  { id: 'sargas', name: '사르가스', en: 'Sargas', bayer: 'θ Sco', ra: 17.6219, dec: -42.9978, mag: 1.87, color: '#fff0c4' },
  { id: 'dschubba', name: '드슈바', en: 'Dschubba', bayer: 'δ Sco', ra: 16.0055, dec: -22.6217, mag: 2.32, color: '#c8e0ff' },
  { id: 'graffias', name: '아크라브', en: 'Acrab', bayer: 'β Sco', ra: 16.0906, dec: -19.8055, mag: 2.62, color: '#c4dcff' },
  { id: 'piSco', name: 'π Sco', en: 'π Sco', bayer: 'π Sco', ra: 15.9809, dec: -26.1141, mag: 2.89, color: '#c4dcff' },
  { id: 'larawag', name: '라라와그', en: 'Larawag', bayer: 'ε Sco', ra: 16.8361, dec: -34.2932, mag: 2.29, color: '#ffcf94' },
  { id: 'zetaSco', name: 'ζ² Sco', en: 'ζ² Sco', bayer: 'ζ² Sco', ra: 16.9096, dec: -42.3620, mag: 3.62, color: '#ffbc7e' },
  { id: 'etaSco', name: 'η Sco', en: 'η Sco', bayer: 'η Sco', ra: 17.2026, dec: -43.2392, mag: 3.33, color: '#fff1cc' },
  { id: 'kappaSco', name: 'κ Sco', en: 'κ Sco', bayer: 'κ Sco', ra: 17.7082, dec: -39.0299, mag: 2.41, color: '#c4dcff' },
  { id: 'tauSco', name: 'τ Sco', en: 'τ Sco', bayer: 'τ Sco', ra: 16.5981, dec: -28.2160, mag: 2.82, color: '#c0d8ff' },

  // Sagittarius (궁수자리 - Teapot / Galactic Core!)
  { id: 'kausAustralis', name: '카우스 아우스트랄리스', shortName: '카우스 A.', en: 'Kaus Australis', bayer: 'ε Sgr', ra: 18.4029, dec: -34.3846, mag: 1.85, color: '#d0e4ff', tip: '주전자(Teapot) 모양의 바닥 모서리. 주둥이 방향에 은하수 중심부가 있습니다.' },
  { id: 'nunki', name: '눈키', en: 'Nunki', bayer: 'σ Sgr', ra: 18.9211, dec: -26.2967, mag: 2.02, color: '#c4dcff' },
  { id: 'ascella', name: '아스켈라', en: 'Ascella', bayer: 'ζ Sgr', ra: 19.0435, dec: -29.8801, mag: 2.59, color: '#edf3ff' },
  { id: 'kausMedia', name: '카우스 메디아', en: 'Kaus Media', bayer: 'δ Sgr', ra: 18.3499, dec: -29.8281, mag: 2.70, color: '#ffc98a' },
  { id: 'kausBorealis', name: '카우스 보레알리스', en: 'Kaus Borealis', bayer: 'λ Sgr', ra: 18.4664, dec: -25.4217, mag: 2.81, color: '#ffd59a' },
  { id: 'alnasl', name: '알나슬', en: 'Alnasl', bayer: 'γ Sgr', ra: 18.0968, dec: -30.4241, mag: 2.99, color: '#ffd69e', tip: '주전자 주둥이 끝 별. 이 별 바로 북서쪽이 은하수 중심부(Sgr A*)입니다!' },
  { id: 'phiSgr', name: 'φ Sgr', en: 'φ Sgr', bayer: 'φ Sgr', ra: 18.7609, dec: -26.9908, mag: 3.17, color: '#cde2ff' },
  { id: 'tauSgr', name: 'τ Sgr', en: 'τ Sgr', bayer: 'τ Sgr', ra: 19.1157, dec: -27.6703, mag: 3.32, color: '#ffd499' },

  // Leo (사자자리)
  { id: 'regulus', name: '레굴루스', en: 'Regulus', bayer: 'α Leo', ra: 10.1395, dec: 11.9672, mag: 1.35, color: '#cfe4ff', tip: '봄의 대삼각형과 낫 모양 사자 머리의 기준별입니다.' },
  { id: 'denebola', name: '데네볼라', en: 'Denebola', bayer: 'β Leo', ra: 11.8177, dec: 14.5721, mag: 2.14, color: '#eef4ff' },
  { id: 'algieba', name: '알기에바', en: 'Algieba', bayer: 'γ Leo', ra: 10.3329, dec: 19.8415, mag: 2.08, color: '#ffd294' },
  { id: 'zosma', name: '조스마', en: 'Zosma', bayer: 'δ Leo', ra: 11.2351, dec: 20.5237, mag: 2.56, color: '#eef4ff' },
  { id: 'chertan', name: '체르탄', en: 'Chertan', bayer: 'θ Leo', ra: 11.2373, dec: 15.4296, mag: 3.34, color: '#edf3ff' },
  { id: 'adhafara', name: '아다페라', en: 'Adhafera', bayer: 'ζ Leo', ra: 10.2782, dec: 23.4173, mag: 3.44, color: '#fff3d4' },
  { id: 'rasalas', name: '라살라스', en: 'Rasalas', bayer: 'μ Leo', ra: 9.8793, dec: 26.0070, mag: 3.88, color: '#ffd094' },
  { id: 'etaLeo', name: 'η Leo', en: 'η Leo', bayer: 'η Leo', ra: 10.1225, dec: 16.7627, mag: 3.52, color: '#edf3ff' },

  // Boötes & Virgo (목동자리 · 처녀자리)
  { id: 'arcturus', name: '아크투루스', en: 'Arcturus', bayer: 'α Boo', ra: 14.2610, dec: 19.1824, mag: -0.05, color: '#ffbf80', tip: '북두칠성 손잡이를 따라 곡선으로 내려가면 만나는 주황빛 1등성입니다.' },
  { id: 'izar', name: '이자르', en: 'Izar', bayer: 'ε Boo', ra: 14.7498, dec: 27.0742, mag: 2.37, color: '#ffd294' },
  { id: 'muphrid', name: '무프리드', en: 'Muphrid', bayer: 'η Boo', ra: 13.9114, dec: 18.3977, mag: 2.68, color: '#fff0c4' },
  { id: 'seginus', name: '세기누스', en: 'Seginus', bayer: 'γ Boo', ra: 14.5346, dec: 38.3083, mag: 3.03, color: '#eef4ff' },
  { id: 'nekkar', name: '네카르', en: 'Nekkar', bayer: 'β Boo', ra: 15.0323, dec: 40.3906, mag: 3.50, color: '#ffd99e' },
  { id: 'rhoBoo', name: 'ρ Boo', en: 'ρ Boo', bayer: 'ρ Boo', ra: 14.5300, dec: 30.3714, mag: 3.58, color: '#ffc987' },

  { id: 'spica', name: '스피카', en: 'Spica', bayer: 'α Vir', ra: 13.4199, dec: -11.1613, mag: 0.97, color: '#c8e0ff', tip: '아크투루스에서 더 내려가면 보이는 청백색 진주빛 1등성입니다.' },
  { id: 'porrima', name: '포리마', en: 'Porrima', bayer: 'γ Vir', ra: 12.6943, dec: -1.4494, mag: 2.74, color: '#fff6de' },
  { id: 'vindemiatrix', name: '빈데미아트릭스', en: 'Vindemiatrix', bayer: 'ε Vir', ra: 13.0363, dec: 10.9591, mag: 2.83, color: '#ffdfa8' },
  { id: 'heze', name: '헤제', en: 'Heze', bayer: 'ζ Vir', ra: 13.5782, dec: -0.5958, mag: 3.37, color: '#edf3ff' },
  { id: 'auva', name: '아우바', en: 'Auva', bayer: 'δ Vir', ra: 12.9267, dec: 3.3975, mag: 3.38, color: '#ffb880' },
  { id: 'zavijava', name: '자비자바', en: 'Zavijava', bayer: 'β Vir', ra: 11.8449, dec: 1.7647, mag: 3.61, color: '#fff3d8' },

  // Pegasus & Andromeda (가을 대사각형 · 안드로메다)
  { id: 'markab', name: '마르카브', en: 'Markab', bayer: 'α Peg', ra: 23.0794, dec: 15.2053, mag: 2.49, color: '#e4eeff' },
  { id: 'scheat', name: '쉐아트', en: 'Scheat', bayer: 'β Peg', ra: 23.0629, dec: 28.0828, mag: 2.42, color: '#ffad75' },
  { id: 'algenib', name: '알게니브', en: 'Algenib', bayer: 'γ Peg', ra: 0.2206, dec: 15.1836, mag: 2.83, color: '#c8e0ff' },
  { id: 'enif', name: '에니프', en: 'Enif', bayer: 'ε Peg', ra: 21.7364, dec: 9.8750, mag: 2.39, color: '#ffc280' },
  { id: 'alpheratz', name: '알페라츠', en: 'Alpheratz', bayer: 'α And', ra: 0.1398, dec: 29.0904, mag: 2.06, color: '#d4e6ff', tip: '페가수스 사각형의 북동쪽 모서리이자 안드로메다자리 시작 별입니다.' },
  { id: 'mirach', name: '미라크', en: 'Mirach', bayer: 'β And', ra: 1.1622, dec: 35.6206, mag: 2.05, color: '#ffb478', tip: '북쪽으로 두 별 올라가면 안드로메다 은하(M31)를 쉽게 찾을 수 있습니다.' },
  { id: 'almach', name: '알마크', en: 'Almach', bayer: 'γ And', ra: 2.0650, dec: 42.3297, mag: 2.10, color: '#ffcb8c' },
  { id: 'deltaAnd', name: 'δ And', en: 'δ And', bayer: 'δ And', ra: 0.6555, dec: 30.8610, mag: 3.27, color: '#ffd094' },

  // Perseus (페르세우스자리)
  { id: 'mirfak', name: '미르파크', en: 'Mirfak', bayer: 'α Per', ra: 3.4054, dec: 49.8612, mag: 1.79, color: '#fff2cc' },
  { id: 'algol', name: '알골', en: 'Algol', bayer: 'β Per', ra: 3.1361, dec: 40.9556, mag: 2.12, color: '#d4e6ff', tip: '대표적인 식변광성(악마의 별)으로 약 2.87일마다 밝기가 변합니다.' },
  { id: 'zetaPer', name: 'ζ Per', en: 'ζ Per', bayer: 'ζ Per', ra: 3.9016, dec: 31.8836, mag: 2.85, color: '#c8e0ff' },
  { id: 'epsilonPer', name: 'ε Per', en: 'ε Per', bayer: 'ε Per', ra: 3.9642, dec: 40.0102, mag: 2.89, color: '#c4dcff' },
  { id: 'deltaPer', name: 'δ Per', en: 'δ Per', bayer: 'δ Per', ra: 3.7155, dec: 47.7876, mag: 3.01, color: '#c8e0ff' },

  // Piscis Austrinus (포말하우트)
  { id: 'fomalhaut', name: '포말하우트', en: 'Fomalhaut', bayer: 'α PsA', ra: 22.9608, dec: -29.6222, mag: 1.16, color: '#eef4ff', tip: '가을철 남쪽 하늘에서 홀로 밝게 빛나는 고독한 1등성입니다.' },

  // Corona Borealis (북쪽왕관자리)
  { id: 'alphecca', name: '알페카', en: 'Alphecca', bayer: 'α CrB', ra: 15.5781, dec: 26.7147, mag: 2.23, color: '#eef4ff' },
  { id: 'nusakan', name: '누사칸', en: 'Nusakan', bayer: 'β CrB', ra: 15.4639, dec: 29.1057, mag: 3.68, color: '#f2f6ff' },
  { id: 'gammaCrB', name: 'γ CrB', en: 'γ CrB', bayer: 'γ CrB', ra: 15.7124, dec: 26.2956, mag: 3.84, color: '#eef4ff' },
  { id: 'thetaCrB', name: 'θ CrB', en: 'θ CrB', bayer: 'θ CrB', ra: 15.5494, dec: 31.3591, mag: 4.14, color: '#d0e4ff' },

  // Southern Cross & Centaurus (for Southern Hemisphere preset test)
  { id: 'acrux', name: '아크룩스', en: 'Acrux', bayer: 'α Cru', ra: 12.4433, dec: -63.0991, mag: 0.76, color: '#bfd8ff' },
  { id: 'mimosa', name: '미모사', en: 'Mimosa', bayer: 'β Cru', ra: 12.7953, dec: -59.6888, mag: 1.25, color: '#bfd8ff' },
  { id: 'gacrux', name: '가크룩스', en: 'Gacrux', bayer: 'γ Cru', ra: 12.5194, dec: -57.1132, mag: 1.63, color: '#ff9e68' },
  { id: 'imai', name: '이마이', en: 'Imai', bayer: 'δ Cru', ra: 12.2525, dec: -58.7489, mag: 2.79, color: '#c4dcff' },
  { id: 'alphaCen', name: '알파 센타우리', en: 'Rigil Kentaurus', bayer: 'α Cen', ra: 14.6601, dec: -60.8340, mag: -0.01, color: '#fff2cc' },
  { id: 'hadar', name: '하다르', en: 'Hadar', bayer: 'β Cen', ra: 14.0637, dec: -60.3730, mag: 0.61, color: '#c2dbff' },

  // Background filler stars for rich realistic sky dome
  { id: 'canopus', name: '카노푸스', en: 'Canopus', bayer: 'α Car', ra: 6.3992, dec: -52.6957, mag: -0.74, color: '#fff6de', tip: '시리우스 다음으로 밝은 남반구 별. 제주·남해안 수평선 부근에서 드물게 보입니다.' },
  { id: 'achernar', name: '아케르나르', en: 'Achernar', bayer: 'α Eri', ra: 1.6286, dec: -57.2368, mag: 0.46, color: '#c8e0ff' },
  { id: 'alphard', name: '알파드', en: 'Alphard', bayer: 'α Hya', ra: 9.4598, dec: -8.6586, mag: 1.98, color: '#ffc280' },
  { id: 'rasalhague', name: '라살하게', en: 'Rasalhague', bayer: 'α Oph', ra: 17.5822, dec: 12.5600, mag: 2.08, color: '#eef4ff' },
  { id: 'hamal', name: '하말', en: 'Hamal', bayer: 'α Ari', ra: 2.1196, dec: 23.4624, mag: 2.00, color: '#ffd094' },
  { id: 'diphda', name: '디프다', en: 'Diphda', bayer: 'β Cet', ra: 0.7265, dec: -17.9866, mag: 2.04, color: '#ffd499' },
  { id: 'menkar', name: '멘카르', en: 'Menkar', bayer: 'α Cet', ra: 3.0380, dec: 4.0897, mag: 2.54, color: '#ffaa72' },
  { id: 'eltanin', name: '엘타닌', en: 'Eltanin', bayer: 'γ Dra', ra: 17.9434, dec: 51.4889, mag: 2.24, color: '#ffb578' },
  { id: 'rastaban', name: '라스타반', en: 'Rastaban', bayer: 'β Dra', ra: 17.5072, dec: 52.3014, mag: 2.79, color: '#ffe2aa' },
  { id: 'thuban', name: '투반', en: 'Thuban', bayer: 'α Dra', ra: 14.0731, dec: 64.3758, mag: 3.65, color: '#eef4ff' },
  { id: 'corCaroli', name: '코르 카롤리', en: 'Cor Caroli', bayer: 'α CVn', ra: 12.9338, dec: 38.3184, mag: 2.89, color: '#eef4ff' },
  { id: 'sabik', name: '사비크', en: 'Sabik', bayer: 'η Oph', ra: 17.1730, dec: -15.7249, mag: 2.43, color: '#eef4ff' },
  { id: 'unukalhai', name: '우누칼하이', en: 'Unukalhai', bayer: 'α Ser', ra: 15.7378, dec: 6.4256, mag: 2.63, color: '#ffd294' },
  { id: 'kornephoros', name: '코르네포로스', en: 'Kornephoros', bayer: 'β Her', ra: 16.5037, dec: 21.4896, mag: 2.78, color: '#ffe4b0' },
  { id: 'gemma', name: '시네프', en: 'ζ Her', bayer: 'ζ Her', ra: 16.6881, dec: 31.6027, mag: 2.81, color: '#fff3d4' },
  { id: 'sualocin', name: '수알로신', en: 'Sualocin', bayer: 'α Del', ra: 20.6606, dec: 15.9121, mag: 3.77, color: '#dceaff' },
  { id: 'rotanev', name: '로타네브', en: 'Rotanev', bayer: 'β Del', ra: 20.6256, dec: 14.5951, mag: 3.64, color: '#fff3d6' },
  { id: 'gammaDel', name: 'γ Del', en: 'γ Del', bayer: 'γ Del', ra: 20.7774, dec: 16.1244, mag: 4.27, color: '#ffdfaa' },
  { id: 'deltaDel', name: 'δ Del', en: 'δ Del', bayer: 'δ Del', ra: 20.7246, dec: 15.0746, mag: 4.43, color: '#eef4ff' },
  { id: 'arneb', name: '아르네브', en: 'Arneb', bayer: 'α Lep', ra: 5.5455, dec: -17.8223, mag: 2.58, color: '#fff6de' },
  { id: 'nihal', name: '니할', en: 'Nihal', bayer: 'β Lep', ra: 5.4708, dec: -20.7594, mag: 2.81, color: '#ffe5b2' },
  { id: 'denebAlgedi', name: '데네브 알게디', en: 'Deneb Algedi', bayer: 'δ Cap', ra: 21.7840, dec: -16.1273, mag: 2.85, color: '#eef4ff' },
  { id: 'zubeneschamali', name: '주벤에샤말리', en: 'Zubeneschamali', bayer: 'β Lib', ra: 15.2834, dec: -9.3829, mag: 2.61, color: '#c8e4ff' },
  { id: 'zubenelgenubi', name: '주벤엘게누비', en: 'Zubenelgenubi', bayer: 'α Lib', ra: 14.8480, dec: -16.0418, mag: 2.75, color: '#eef4ff' }
];

export const STAR_MAP = Object.fromEntries(STARS.map((s) => [s.id, s]));

export const CONSTELLATIONS = [
  {
    id: 'ori', name: '오리온자리', en: 'Orion', season: '겨울',
    anchor: 'alnilam',
    desc: '삼태성과 베텔게우스·리겔이 뚜렷해 겨울철 가장 쉽게 찾는 대표 별자리입니다.',
    lines: [
      ['meissa', 'betelgeuse'], ['meissa', 'bellatrix'],
      ['betelgeuse', 'bellatrix'], ['betelgeuse', 'alnitak'], ['bellatrix', 'mintaka'],
      ['mintaka', 'alnilam'], ['alnilam', 'alnitak'],
      ['mintaka', 'rigel'], ['alnitak', 'saiph'], ['rigel', 'saiph']
    ]
  },
  {
    id: 'cma', name: '큰개자리', en: 'Canis Major', season: '겨울',
    anchor: 'sirius',
    desc: '밤하늘 최고 밝기의 시리우스를 품고 있는 겨울 별자리입니다.',
    lines: [
      ['mirzam', 'sirius'], ['sirius', 'muliphein'], ['sirius', 'wezen'],
      ['wezen', 'adhara'], ['wezen', 'aludra']
    ]
  },
  {
    id: 'cmi', name: '작은개자리', en: 'Canis Minor', season: '겨울',
    anchor: 'procyon',
    desc: '시리우스·베텔게우스와 겨울철 대삼각형을 이룹니다.',
    lines: [['procyon', 'gomeisa']]
  },
  {
    id: 'tau', name: '황소자리', en: 'Taurus', season: '겨울',
    anchor: 'aldebaran',
    desc: '붉은 눈 알데바란과 플레이아데스(M45) 성단으로 유명합니다.',
    lines: [
      ['lambdaTau', 'gammaTau'], ['gammaTau', 'aldebaran'], ['gammaTau', 'epsilonTau'],
      ['aldebaran', 'zetaTau'], ['epsilonTau', 'elnath']
    ]
  },
  {
    id: 'aur', name: '마차부자리', en: 'Auriga', season: '겨울',
    anchor: 'capella',
    desc: '겨울 천정 부근 오각형 모양과 밝은 카펠라가 돋보입니다.',
    lines: [
      ['capella', 'menkalinan'], ['menkalinan', 'mahasim'], ['mahasim', 'elnath'],
      ['elnath', 'hassaleh'], ['hassaleh', 'almaaz'], ['almaaz', 'capella']
    ]
  },
  {
    id: 'gem', name: '쌍둥이자리', en: 'Gemini', season: '겨울',
    anchor: 'pollux',
    desc: '카스토르와 폴룩스 두 밝은 별이 나란히 머리 역할을 합니다.',
    lines: [
      ['castor', 'pollux'], ['castor', 'mebsuta'], ['mebsuta', 'tejat'],
      ['pollux', 'wasat'], ['wasat', 'alhena']
    ]
  },
  {
    id: 'uma', name: '큰곰자리', en: 'Ursa Major', season: '봄 · 주극성',
    anchor: 'alioth',
    desc: '북두칠성이 속한 별자리. 두베→메라크 방향으로 북극성을 찾습니다.',
    lines: [
      ['dubhe', 'merak'], ['merak', 'phecda'], ['phecda', 'megrez'],
      ['megrez', 'dubhe'], ['megrez', 'alioth'], ['alioth', 'mizar'], ['mizar', 'alkaid']
    ]
  },
  {
    id: 'umi', name: '작은곰자리', en: 'Ursa Minor', season: '사계절 · 주극성',
    anchor: 'polaris',
    desc: '손잡이 끝에 북극성이 있어 밤하늘 회전 중심을 알려 줍니다.',
    lines: [
      ['polaris', 'yildun'], ['yildun', 'epsilonUMi'], ['epsilonUMi', 'zetaUMi'],
      ['zetaUMi', 'kochab'], ['kochab', 'pherkad'], ['pherkad', 'etaUMi'], ['etaUMi', 'zetaUMi']
    ]
  },
  {
    id: 'cas', name: '카시오페이아자리', en: 'Cassiopeia', season: '가을 · 주극성',
    anchor: 'gammaCas',
    desc: '선명한 W자 모양. 가을·겨울 은하수가 이 별자리를 관통합니다.',
    lines: [['caph', 'schedar'], ['schedar', 'gammaCas'], ['gammaCas', 'ruchbah'], ['ruchbah', 'segin']]
  },
  {
    id: 'cep', name: '세페우스자리', en: 'Cepheus', season: '가을 · 주극성',
    anchor: 'alderamin',
    desc: '집 모양 오각형으로, 북쪽 하늘 은하수 촬영 구도에 자주 등장합니다.',
    lines: [['alderamin', 'alfirk'], ['alfirk', 'errai'], ['errai', 'iotaCep'], ['iotaCep', 'zetaCep'], ['zetaCep', 'alderamin']]
  },
  {
    id: 'cyg', name: '백조자리', en: 'Cygnus', season: '여름',
    anchor: 'sadr',
    desc: '북십자성 모양으로 은하수를 따라 날아갑니다. 붉은 발광 성운이 풍부합니다.',
    lines: [['deneb', 'sadr'], ['sadr', 'albireo'], ['deltaCyg', 'sadr'], ['sadr', 'gienahCyg']]
  },
  {
    id: 'lyr', name: '거문고자리', en: 'Lyra', season: '여름',
    anchor: 'vega',
    desc: '베가(직녀성)가 눈부시며 작은 평행사변형 속에 고리 성운(M57)이 숨어 있습니다.',
    lines: [['vega', 'zetaLyr'], ['zetaLyr', 'delta2Lyr'], ['delta2Lyr', 'sulafat'], ['sulafat', 'sheliak'], ['sheliak', 'zetaLyr']]
  },
  {
    id: 'aql', name: '독수리자리', en: 'Aquila', season: '여름',
    anchor: 'altair',
    desc: '알타이르(견우성)와 양옆 두 별이 이루는 직선이 찾기 쉽습니다.',
    lines: [['tarazed', 'altair'], ['altair', 'alshain'], ['altair', 'zetaAql'], ['altair', 'lambdaAql']]
  },
  {
    id: 'sco', name: '전갈자리', en: 'Scorpius', season: '여름',
    anchor: 'antares',
    desc: '은하수 중심부 서쪽을 화려하게 장식하는 여름철 대표 별자리입니다.',
    lines: [
      ['graffias', 'dschubba'], ['piSco', 'dschubba'], ['dschubba', 'antares'],
      ['antares', 'tauSco'], ['tauSco', 'larawag'], ['larawag', 'zetaSco'],
      ['zetaSco', 'etaSco'], ['etaSco', 'sargas'], ['sargas', 'kappaSco'], ['kappaSco', 'shaula']
    ]
  },
  {
    id: 'sgr', name: '궁수자리', en: 'Sagittarius', season: '여름',
    anchor: 'kausMedia',
    desc: '주전자(Teapot) 모양의 주둥이 바로 앞이 우리 은하 중심부입니다. 은하수 촬영의 핵심!',
    lines: [
      ['alnasl', 'kausMedia'], ['kausMedia', 'kausBorealis'], ['kausBorealis', 'phiSgr'],
      ['phiSgr', 'nunki'], ['nunki', 'tauSgr'], ['tauSgr', 'ascella'],
      ['ascella', 'kausAustralis'], ['kausAustralis', 'alnasl'],
      ['kausMedia', 'kausAustralis'], ['kausBorealis', 'phiSgr'], ['phiSgr', 'ascella']
    ]
  },
  {
    id: 'leo', name: '사자자리', en: 'Leo', season: '봄',
    anchor: 'algieba',
    desc: '역물음표(낫 모양) 머리와 레굴루스, 데네볼라가 봄 하늘을 대표합니다.',
    lines: [
      ['rasalas', 'adhafara'], ['adhafara', 'algieba'], ['algieba', 'etaLeo'], ['etaLeo', 'regulus'],
      ['algieba', 'zosma'], ['zosma', 'denebola'], ['denebola', 'chertan'], ['chertan', 'regulus']
    ]
  },
  {
    id: 'boo', name: '목동자리', en: 'Boötes', season: '봄',
    anchor: 'arcturus',
    desc: '아크투루스를 꼭짓점으로 하는 연(Kite) 모양이 선명합니다.',
    lines: [
      ['arcturus', 'muphrid'], ['arcturus', 'izar'], ['izar', 'rhoBoo'],
      ['rhoBoo', 'nekkar'], ['nekkar', 'seginus'], ['seginus', 'arcturus']
    ]
  },
  {
    id: 'vir', name: '처녀자리', en: 'Virgo', season: '봄',
    anchor: 'spica',
    desc: '봄의 대곡선 끝에 위치한 스피카가 맑게 빛납니다.',
    lines: [['zavijava', 'porrima'], ['porrima', 'auva'], ['auva', 'vindemiatrix'], ['porrima', 'heze'], ['heze', 'spica']]
  },
  {
    id: 'peg', name: '페가수스자리', en: 'Pegasus', season: '가을',
    anchor: 'markab',
    desc: '가을의 대사각형을 이루는 넓은 별자리입니다.',
    lines: [['markab', 'scheat'], ['scheat', 'alpheratz'], ['alpheratz', 'algenib'], ['algenib', 'markab'], ['markab', 'enif']]
  },
  {
    id: 'and', name: '안드로메다자리', en: 'Andromeda', season: '가을',
    anchor: 'mirach',
    desc: '알페라츠에서 이어지는 별줄기 근처에 안드로메다 은하(M31)가 있습니다.',
    lines: [['alpheratz', 'deltaAnd'], ['deltaAnd', 'mirach'], ['mirach', 'almach']]
  },
  {
    id: 'per', name: '페르세우스자리', en: 'Perseus', season: '가을 · 겨울',
    anchor: 'mirfak',
    desc: '8월 페르세우스자리 유성우의 복사점이 위치한 별자리입니다.',
    lines: [['algol', 'mirfak'], ['mirfak', 'deltaPer'], ['deltaPer', 'epsilonPer'], ['epsilonPer', 'zetaPer']]
  },
  {
    id: 'crb', name: '북쪽왕관자리', en: 'Corona Borealis', season: '봄 · 여름',
    anchor: 'alphecca',
    desc: '아름다운 반원형 티아라 모양을 띱니다.',
    lines: [['thetaCrB', 'nusakan'], ['nusakan', 'alphecca'], ['alphecca', 'gammaCrB']]
  },
  {
    id: 'del', name: '돌고래자리', en: 'Delphinus', season: '여름',
    anchor: 'sualocin',
    desc: '여름철 대삼각형 동쪽의 아기자기한 마름모꼴 별자리입니다.',
    lines: [['sualocin', 'rotanev'], ['rotanev', 'deltaDel'], ['deltaDel', 'gammaDel'], ['gammaDel', 'sualocin']]
  },
  {
    id: 'cru', name: '남십자자리', en: 'Crux', season: '남반구',
    anchor: 'mimosa',
    desc: '남반구 대표 별자리(시드니 등 남반구 프리셋 위치에서 확인 가능).',
    lines: [['acrux', 'gacrux'], ['mimosa', 'imai']]
  }
];

/**
 * Key Deep Sky Objects (especially iconic Milky Way astrophotography targets)
 */
export const DSOS = [
  { id: 'gc', name: '은하수 중심부', en: 'Galactic Core (Sgr A*)', ra: 17.7611, dec: -29.0078, kind: 'CORE', tip: '가장 두껍고 밝은 황금빛 먼지띠와 암흑대가 모인 핵심 촬영 구도입니다. 궁수자리 주전자 주둥이 바로 북서쪽!' },
  { id: 'm8', name: 'M8 석호 성운', en: 'Lagoon Nebula', ra: 18.0633, dec: -24.3867, kind: 'NEB', tip: '은하수 중심부 바로 위에 있는 붉은 발광 성운. 광각 은하수 사진에도 분홍빛 점으로 찍힙니다.' },
  { id: 'm20', name: 'M20 삼렬 성운', en: 'Trifid Nebula', ra: 18.0439, dec: -23.0300, kind: 'NEB', tip: '석호 성운 바로 북쪽의 청·적색 복합 성운입니다.' },
  { id: 'm24', name: 'M24 궁수자리 성운', en: 'Small Sagittarius Star Cloud', ra: 18.2825, dec: -18.5167, kind: 'CL', tip: '은하수 중심부 북쪽에서 유독 짙고 밝은 별구름입니다.' },
  { id: 'm7', name: 'M7 프톨레마이오스 성단', en: 'Ptolemy Cluster', ra: 17.8981, dec: -34.7933, kind: 'CL', tip: '전갈 꼬리 옆에서 맨눈으로도 보이는 산개성단입니다.' },
  { id: 'm31', name: 'M31 안드로메다 은하', en: 'Andromeda Galaxy', ra: 0.7123, dec: 41.2692, kind: 'GAL', tip: '어두운 밤하늘에서 맨눈으로 보이는 가장 먼 천체(약 250만 광년). 가을 은하수 옆 필수 타깃!' },
  { id: 'm42', name: 'M42 오리온 대성운', en: 'Orion Nebula', ra: 5.5881, dec: -5.3911, kind: 'NEB', tip: '삼태성 아래 칼자리 중앙의 밝은 발광 성운. 스마트폰 장노출로도 포착됩니다.' },
  { id: 'm45', name: 'M45 플레이아데스 성단', en: 'Pleiades (Seven Sisters)', ra: 3.7900, dec: 24.1050, kind: 'CL', tip: '황소자리 어깨 위 푸른 산개성단(좀생이별). 겨울철 별사진의 단골 주인공입니다.' },
  { id: 'ngc7000', name: 'NGC 7000 북아메리카 성운', en: 'North America Nebula', ra: 20.9883, dec: 44.3300, kind: 'NEB', tip: '백조자리 데네브 바로 동쪽의 대형 붉은 성운입니다.' },
  { id: 'm13', name: 'M13 헤르쿨레스 구상성단', en: 'Great Hercules Cluster', ra: 16.6949, dec: 36.4613, kind: 'CL', tip: '북반구에서 가장 화려한 구상성단 중 하나입니다.' }
];

/**
 * Korean stargazing hotspots + Southern Hemisphere test site
 */
export const LOCATION_PRESETS = [
  { id: 'seoul', name: '서울 (시청)', lat: 37.5665, lon: 126.9780, bortle: 'Bortle 8~9' },
  { id: 'anbandegi', name: '강릉 안반데기', lat: 37.6213, lon: 128.7385, bortle: 'Bortle 4' },
  { id: 'beotgogae', name: '양평 벗고개', lat: 37.4995, lon: 127.6020, bortle: 'Bortle 5' },
  { id: 'yeongyang', name: '영양 수비면(국제밤하늘)', lat: 36.8295, lon: 129.2111, bortle: 'Bortle 2~3' },
  { id: 'jeju1100', name: '제주 1100고지', lat: 33.3578, lon: 126.4631, bortle: 'Bortle 3~4' },
  { id: 'hapcheon', name: '합천 황매산', lat: 35.4959, lon: 127.9756, bortle: 'Bortle 3~4' },
  { id: 'sydney', name: '호주 시드니 (남반구 테스트)', lat: -33.8688, lon: 151.2093, bortle: 'Bortle 7' }
];

/**
 * Equipment presets for NPF / 500 rule calculator
 */
export const CAMERA_PRESETS = [
  { id: 'phone-1x', name: '스마트폰 1x (24mm eq)', focal: 6.8, aperture: 1.8, pitch: 1.2, crop: 3.5 },
  { id: 'phone-uw', name: '스마트폰 초광각 (13mm eq)', focal: 2.2, aperture: 2.2, pitch: 1.0, crop: 5.9 },
  { id: 'ff-14', name: '풀프레임 14mm f/1.8', focal: 14, aperture: 1.8, pitch: 5.9, crop: 1.0 },
  { id: 'ff-20', name: '풀프레임 20mm f/1.8', focal: 20, aperture: 1.8, pitch: 5.9, crop: 1.0 },
  { id: 'ff-24', name: '풀프레임 24mm f/1.4', focal: 24, aperture: 1.4, pitch: 5.9, crop: 1.0 },
  { id: 'apsc-16', name: 'APS-C 16mm f/1.4', focal: 16, aperture: 1.4, pitch: 3.9, crop: 1.5 },
  { id: 'apsc-12', name: 'APS-C 12mm f/2.0', focal: 12, aperture: 2.0, pitch: 3.9, crop: 1.5 },
  { id: 'mft-75', name: 'MFT 7.5mm f/2.0', focal: 7.5, aperture: 2.0, pitch: 3.3, crop: 2.0 }
];

export const DEFAULT_CHECKLIST = [
  '튼튼한 삼각대 및 볼헤드 체결 확인',
  '예비 배터리 · 보조배터리 · 핫팩(결로/방한)',
  'RAW(DNG) 촬영 모드 설정 및 메모리카드 여유 확인',
  '손떨림 방지(OIS / IBIS) OFF',
  '수동 초점(MF) → 밝은 별 10배 확대로 점상 맞추기',
  'NPF 룰 기준 셔터스피드 · 2초 타이머 또는 릴리즈',
  '화이트밸런스 3800K~4200K 고정 (색온도 일관성)',
  '렌즈 워머 장착 및 주변 불빛 차단(적색 라이트 사용)'
];

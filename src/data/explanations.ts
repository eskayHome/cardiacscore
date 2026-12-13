export interface ReferenceLink {
  label: string;
  source: string;
  url: string;
}

export interface ExplanationTopic {
  id: string;
  category: string;
  title: string;
  summary: string;
  details: string[];
  formula?: string;
  clinicalNote?: string;
  links: ReferenceLink[];
}

export const EXPLANATION_TOPICS: Record<string, ExplanationTopic> = {
  daubeney: {
    id: 'daubeney',
    category: 'Primary Literature',
    title: 'Daubeney et al. (1999) Echocardiographic Nomograms',
    summary:
      'Published in Cardiology in the Young (1999), Daubeney and colleagues measured cardiac valve and great-vessel dimensions by 2D transthoracic echocardiography in 125 healthy infants and children.',
    details: [
      'Each structure was regressed against Du Bois Body Surface Area (BSA) using a natural-logarithmic (log-log) linear model to preserve homoscedasticity across the wide pediatric size spectrum.',
      'Table 1D-2 summarizes the intercept, slope, log-domain root-mean-square error (SD), sample size (n), and correlation coefficient (r) used directly by this calculator.',
      'Because pediatric cardiac z-score equations vary by cohort, BSA formula, and imaging convention, serial follow-up measurements should consistently reference the same nomogram dataset.',
    ],
    formula: 'Ln(mean, cm) = Intercept + Slope · Ln(BSA)',
    clinicalNote:
      'Cohort covered normal infants and children across approximately 0.1 to 2.0 m² BSA. Always corroborate borderline values with contemporary ASE pediatric guidelines.',
    links: [
      {
        label: 'Daubeney et al., Cardiol Young 1999 (PubMed · PMID 10476831)',
        source: 'PubMed / NCBI',
        url: 'https://pubmed.ncbi.nlm.nih.gov/10476831/',
      },
      {
        label: 'Cambridge Core DOI Record (10.1017/s1047951100005217)',
        source: 'Cambridge University Press',
        url: 'https://doi.org/10.1017/s1047951100005217',
      },
      {
        label: 'ASE Pediatric Echocardiography Quantification Guidelines (Lopez et al. 2010)',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  dubois: {
    id: 'dubois',
    category: 'Anthropometrics',
    title: 'Du Bois & Du Bois (1916) Body Surface Area',
    summary:
      'Estimates total human body surface area (m²) from weight (kg) and height (cm). Daubeney et al. used Du Bois BSA when fitting the Table 1D-2 regression coefficients.',
    details: [
      'Matching the BSA formula used to derive the regression model is essential: substituting a different BSA formula (such as Haycock or Mosteller) can shift calculated z-scores, especially in neonates and small infants.',
      'Du Bois tends to yield slightly lower BSA estimates in very small infants compared to Haycock (1978), which is why manual BSA entry is also supported if your institutional protocol specifies a pre-computed BSA.',
    ],
    formula: 'BSA (m²) = 0.007184 × weight(kg)^0.425 × height(cm)^0.725',
    clinicalNote:
      'Ensure weight is entered in kilograms (kg) and length/height in centimeters (cm). For neonates, supine crown-heel length is used.',
    links: [
      {
        label: 'Body Surface Area & Du Bois Formula Overview',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Body_surface_area#Du_Bois_formula',
      },
      {
        label: 'The Use of Z-Scores in Paediatric Cardiology (Chubb & Simpson, 2012)',
        source: 'PMC3487208',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3487208/',
      },
    ],
  },

  'manual-bsa': {
    id: 'manual-bsa',
    category: 'Anthropometrics',
    title: 'Direct Manual BSA Override',
    summary:
      'Allows entering an externally calculated Body Surface Area (m²) directly from an echo cart or EHR report without typing weight and height.',
    details: [
      'Echo reporting systems sometimes pre-calculate BSA using Haycock, Mosteller, or Boyd equations. Note that Daubeney Table 1D-2 was calibrated specifically against Du Bois BSA.',
      'When switching to manual override, the calculator pre-fills the current Du Bois value so you can inspect or adjust it cleanly.',
    ],
    links: [
      {
        label: 'Comparison of Pediatric BSA Formulas in Z-Score Equations',
        source: 'PMC3487208',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3487208/',
      },
      {
        label: 'Body Surface Area Equations (Du Bois, Haycock, Mosteller)',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Body_surface_area',
      },
    ],
  },

  'log-normal': {
    id: 'log-normal',
    category: 'Statistical Method',
    title: 'Log-Normal Regression & Asymmetric Z-Bands',
    summary:
      'Taking the natural logarithm of both cardiac diameter and BSA linearizes allometric growth and equalizes measurement variance across neonates through adolescents.',
    details: [
      'In untransformed millimeters, larger hearts have larger absolute spread (heteroscedasticity). Modeling Ln(diameter) yields a constant residual standard deviation (SD) across all body sizes.',
      'When exponentiated back to millimeters via diameter(z) = mean × e^(z · SD), symmetric steps in log-space become asymmetric intervals in mm: the gap from z = 0 to +2 is strictly wider than the gap from −2 to 0.',
      'For reverse lookup, z = [Ln(measured_cm) − Ln(mean_cm)] / SD produces the exact signed standard-deviation score.',
    ],
    formula: 'diameter(z) = mean · e^(z · SD)   |   z = [Ln(measured) − Ln(mean)] / SD',
    links: [
      {
        label: 'Log-Normal Distribution & Multiplicative Intervals',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Log-normal_distribution',
      },
      {
        label: 'Chubb & Simpson (2012): Heteroscedasticity & Z-Score Models',
        source: 'PMC3487208',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3487208/',
      },
    ],
  },

  zscore: {
    id: 'zscore',
    category: 'Clinical Interpretation',
    title: 'Cardiac Z-Scores & Reference Percentiles',
    summary:
      'A z-score expresses how many standard deviations an observed cardiac measurement lies above or below the predicted mean for a patient’s BSA.',
    details: [
      'z = 0 represents the 50th percentile (predicted geometric mean).',
      'z = −2 to +2 spans the conventional 95.4% reference interval (2.28th to 97.72nd percentiles).',
      'z ≤ −2 indicates a structure smaller than expected (potential hypoplasia, e.g., in Tetralogy of Fallot or HLHS evaluation); z ≥ +2 indicates dilation (e.g., aortic root dilation in Marfan syndrome or bicuspid aortic valve).',
      'z ≤ −3 (<0.13th percentile) or z ≥ +3 (>99.87th percentile) denotes marked structural abnormality requiring close clinical correlation.',
    ],
    formula: 'z = (Ln(observed) − Ln(predicted mean)) / SD',
    links: [
      {
        label: 'Standard Score (Z-Score) & Normal Percentiles',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Standard_score',
      },
      {
        label: 'The Use of Z-Scores in Paediatric Cardiology (Open Access)',
        source: 'PMC3487208',
        url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3487208/',
      },
      {
        label: 'ASE Pediatric Quantification Recommendations (Lopez et al.)',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  extrapolation: {
    id: 'extrapolation',
    category: 'Model Boundaries',
    title: 'Extrapolation Beyond the Nomogram Range (0.1–2.0 m²)',
    summary:
      'Daubeney et al. derived these regression lines from normal infants and children spanning roughly 0.1 to 2.0 m² BSA.',
    details: [
      'Below 0.1 m² (extreme prematurity / very low birth weight) or above 2.0 m² (large adults or obesity), allometric scaling may diverge from the pediatric log-linear fit.',
      'Values are still computed mathematically for reference, but prediction intervals widen outside the sampled cohort and should be interpreted cautiously alongside adult or preterm-specific nomograms.',
    ],
    links: [
      {
        label: 'Statistical Extrapolation Risks',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Extrapolation',
      },
      {
        label: 'Daubeney et al. (1999) Original Cohort Abstract',
        source: 'PubMed · PMID 10476831',
        url: 'https://pubmed.ncbi.nlm.nih.gov/10476831/',
      },
    ],
  },

  'browser-agent': {
    id: 'browser-agent',
    category: 'Adaptive Interface',
    title: 'Browser-Agent & Ergonomic Layout Adaptation',
    summary:
      'This web application inspects your browser user-agent string, pointer precision (fine mouse vs. coarse touch), touch capabilities, and viewport geometry to select an ergonomic clinical layout automatically.',
    details: [
      'Desktop browsers (macOS, Windows, Linux with fine pointer and wide viewport) open the Split-Console Workstation: sticky anthropometric controls and reverse lookup on the left, full 8-column z-matrix and live nomogram plot on the right.',
      'Tablet browsers (iPadOS including desktop-class Safari with touch points, Android tablets, mid-width viewports) switch to a balanced 2-column top control deck with touch-sized 44px controls and tabbed matrix/nomogram views.',
      'Mobile phone browsers (iOS Safari, Android Chrome Mobile, narrow viewports) render one-handed bedside cards with +/- stepper buttons, expandable z-band ranges, and a compact fixed bottom navigation bar.',
      'Use the Auto / Desktop / Tablet / Mobile selector in the workspace bar at any time to preview or lock any layout.',
    ],
    links: [
      {
        label: 'Navigator.userAgent Web API Reference',
        source: 'MDN Web Docs',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/userAgent',
      },
      {
        label: 'CSS Pointer Media Feature (fine vs. coarse)',
        source: 'MDN Web Docs',
        url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/@media/pointer',
      },
      {
        label: 'User-Agent Client Hints API (navigator.userAgentData)',
        source: 'MDN Web Docs',
        url: 'https://developer.mozilla.org/en-US/docs/Web/API/Navigator/userAgentData',
      },
    ],
  },

  nomogram: {
    id: 'nomogram',
    category: 'Data Visualization',
    title: 'Reading the Log-Normal Nomogram Curve',
    summary:
      'The interactive nomogram plots expected cardiac diameter (mm) continuously across BSA from 0.1 to 2.0 m², mirroring the published Daubeney figures (A–J).',
    details: [
      'The solid central curve represents z = 0 (predicted mean). The shaded inner band spans z = −2 to +2 (the 95% reference zone), and outer dashed bounds mark z = −3 and +3.',
      'A vertical crosshair tracks the patient’s current BSA. When you enter a measured diameter in the Measurement → Z-Score panel, the exact observed point is plotted onto the curve so you can visually verify its percentile position.',
      'Click any structure row in the table (or select a structure in Reverse Lookup) to switch the plotted nomogram.',
    ],
    links: [
      {
        label: 'Nomogram & Clinical Reference Curves',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Nomogram',
      },
      {
        label: 'Daubeney et al. (1999) Published Figures Reference',
        source: 'PubMed · PMID 10476831',
        url: 'https://pubmed.ncbi.nlm.nih.gov/10476831/',
      },
    ],
  },

  coefficients: {
    id: 'coefficients',
    category: 'Regression Parameters',
    title: 'Interpreting Table 1D-2 Regression Coefficients',
    summary:
      'Every structure in Daubeney Table 1D-2 is defined by five published statistics describing its log-linear fit against BSA.',
    details: [
      'n (Sample size): Number of healthy subjects with adequate acoustic windows included in that structure’s regression.',
      'Intercept (I): Predicted Ln(diameter in cm) when BSA = 1.0 m² (since Ln(1) = 0). Thus e^I × 10 gives the mean diameter in mm for a 1.0 m² child.',
      'Slope (S): Allometric scaling exponent. Because BSA has dimensions of length², linear cardiac diameters geometrically scale close to BSA^0.5 (slopes cluster near 0.47–0.60).',
      'SD (log): Residual root-mean-square error in natural-log space. Smaller SD (e.g., aortic root 0.067) indicates tighter biological precision than larger SD (e.g., pulmonary branches ~0.14).',
      'r (Correlation): Pearson correlation coefficient between Ln(diameter) and Ln(BSA), ranging from 0.93 to 0.98 across all ten structures.',
    ],
    links: [
      {
        label: 'Root-Mean-Square Deviation (RMSE / Residual SD)',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Root_mean_square_deviation',
      },
      {
        label: 'Pearson Correlation Coefficient (r)',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Pearson_correlation_coefficient',
      },
      {
        label: 'Allometric Scaling in Biology',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Allometry',
      },
    ],
  },

  // Individual cardiac structure explanations
  tv: {
    id: 'tv',
    category: 'Anatomical Structure · Figure A',
    title: 'Tricuspid Valve Annulus (Figure A)',
    summary:
      'The right atrioventricular valve orifice separating the right atrium from the right ventricle, crucial in assessing tricuspid hypoplasia, Ebstein anomaly, or right-heart volume loading.',
    details: [
      'Standard measurement plane: Apical 4-chamber (A4C) view in the lateral dimension at end-diastole when leaflets are maximally open.',
      'Measure from the hinge point of the septal leaflet to the hinge point of the anterior/free-wall leaflet (inner edge to inner edge).',
      'Daubeney Table 1D-2 fit: n = 120, Intercept = 1.084, Slope = 0.4945, SD = 0.08121, r = 0.97.',
    ],
    links: [
      {
        label: 'Tricuspid Valve Anatomy & Function',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Tricuspid_valve',
      },
      {
        label: 'ASE Pediatric Echocardiography Valve Measurement Guidelines',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  rvpj: {
    id: 'rvpj',
    category: 'Anatomical Structure · Table 1D-2 Only',
    title: 'RV–Pulmonic Junction (RVOT / Pulmonary Annulus)',
    summary:
      'The ventriculo-arterial junction between the right ventricular infundibulum and the pulmonary valve leaflets, critical in Tetralogy of Fallot and pulmonary stenosis repair planning.',
    details: [
      'Note on source figures: Included verbatim in Daubeney Table 1D-2 (n = 105), though it was not plotted as one of the ten printed nomogram figures in the companion chart pack.',
      'Standard measurement plane: Parasternal short-axis (PSAX) or right-ventricular outflow view in mid-systole at the pulmonary valve hinge points.',
      'Daubeney Table 1D-2 fit: n = 105, Intercept = 0.6367, Slope = 0.5028, SD = 0.1143, r = 0.95.',
    ],
    clinicalNote:
      'In Tetralogy of Fallot, a pulmonary annulus z-score below −2 to −3 often guides surgical decision-making regarding valve-sparing repair vs. transannular patch.',
    links: [
      {
        label: 'Pulmonary Valve & RVOT Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Pulmonary_valve',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines (RVOT & Pulmonary Valve)',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  pt: {
    id: 'pt',
    category: 'Anatomical Structure · Figure C',
    title: 'Pulmonary Trunk / Main Pulmonary Artery (Figure C)',
    summary:
      'The main pulmonary arterial trunk extending from the pulmonary valve sinutubular junction to the bifurcation into right and left pulmonary arteries.',
    details: [
      'Standard measurement plane: High parasternal short-axis view in mid-systole, measuring internal lumen diameter midway between the pulmonary valve and bifurcation.',
      'Assesses post-stenotic dilation, pulmonary hypertension, or supravalvar hypoplasia.',
      'Daubeney Table 1D-2 fit: n = 80, Intercept = 0.6067, Slope = 0.4941, SD = 0.1430, r = 0.93.',
    ],
    links: [
      {
        label: 'Pulmonary Trunk Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Pulmonary_artery',
      },
      {
        label: 'ASE Pediatric Great-Vessel Quantification Guidelines',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  rpa: {
    id: 'rpa',
    category: 'Anatomical Structure · Figure D',
    title: 'Right Pulmonary Artery (Figure D)',
    summary:
      'Courses rightward posterior to the ascending aorta and superior vena cava toward the right lung hilum.',
    details: [
      'Standard measurement plane: High parasternal short-axis or suprasternal short-axis view in mid-systole, just proximal to the first upper-lobe branch.',
      'Used alongside LPA measurements for branch pulmonary artery stenosis assessment and McGoon/Nakata indexing.',
      'Daubeney Table 1D-2 fit: n = 81, Intercept = 0.1396, Slope = 0.5495, SD = 0.1294, r = 0.95.',
    ],
    links: [
      {
        label: 'Pulmonary Artery Branch Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Pulmonary_artery',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  lpa: {
    id: 'lpa',
    category: 'Anatomical Structure · Figure E',
    title: 'Left Pulmonary Artery (Figure E)',
    summary:
      'Courses posteriorly and leftward from the main pulmonary artery bifurcation, closely adjacent to the ligamentum arteriosum / ductus arteriosus.',
    details: [
      'Standard measurement plane: High parasternal short-axis or ductal view in mid-systole, measured proximal to the first lobar bifurcation.',
      'Common site of ductal-tissue constriction (juxtaductal LPA stenosis) in congenital heart disease.',
      'Daubeney Table 1D-2 fit: n = 112, Intercept = 0.2024, Slope = 0.6039, SD = 0.1446, r = 0.94.',
    ],
    links: [
      {
        label: 'Pulmonary Artery Branch Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Pulmonary_artery',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  mvap: {
    id: 'mvap',
    category: 'Anatomical Structure · Figure F',
    title: 'Mitral Valve Annulus — Anteroposterior (Figure F)',
    summary:
      'Minor-axis diameter of the saddle-shaped left atrioventricular valve annulus measured in the parasternal long-axis (PLAX) plane.',
    details: [
      'Standard measurement plane: Parasternal long-axis (PLAX) view in end-diastole at maximal leaflet excursion, from the anterior leaflet hinge point (aorto-mitral curtain) to the posterior annular hinge point.',
      'Because the mitral annulus is elliptical, reporting both anteroposterior (Figure F) and lateral (Figure G) dimensions provides a complete assessment of mitral inflow adequacy.',
      'Daubeney Table 1D-2 fit: n = 124, Intercept = 0.9445, Slope = 0.5022, SD = 0.09403, r = 0.96.',
    ],
    links: [
      {
        label: 'Mitral Valve Anatomy & Annulus Geometry',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Mitral_valve',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines (Mitral Valve)',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  mvl: {
    id: 'mvl',
    category: 'Anatomical Structure · Figure G',
    title: 'Mitral Valve Annulus — Lateral (Figure G)',
    summary:
      'Septal-to-lateral (intercommissural) diameter of the mitral annulus measured in the apical 4-chamber view.',
    details: [
      'Standard measurement plane: Apical 4-chamber (A4C) view in end-diastole from septal to lateral hinge points (inner edge to inner edge).',
      'Essential when evaluating congenital mitral stenosis, Shone complex, or borderline left ventricle for biventricular repair.',
      'Daubeney Table 1D-2 fit: n = 124, Intercept = 0.9651, Slope = 0.4658, SD = 0.09167, r = 0.96.',
    ],
    links: [
      {
        label: 'Mitral Valve Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Mitral_valve',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines (Mitral Valve)',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  ao: {
    id: 'ao',
    category: 'Anatomical Structure · Figure H',
    title: 'Aortic Root / LV–Aortic Junction (Figure H)',
    summary:
      'The aortic valve annulus (ventriculo-aortic junction) at the nadir of the aortic valve cusps, with the tightest variance (SD = 0.06729) in the Daubeney dataset.',
    details: [
      'Standard measurement plane: Parasternal long-axis (PLAX) zoomed view in mid-systole when leaflets are fully open, inner edge to inner edge at the hinge points.',
      'Key parameter in aortic stenosis, LVOT obstruction, Ross procedure sizing, and borderline LV assessment.',
      'Daubeney Table 1D-2 fit: n = 122, Intercept = 0.5183, Slope = 0.5347, SD = 0.06729, r = 0.98.',
    ],
    links: [
      {
        label: 'Aortic Valve & Aortic Root Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Aortic_valve',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines (Aortic Root)',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  sov: {
    id: 'sov',
    category: 'Anatomical Structure · Figure I',
    title: 'Sinuses of Valsalva (Figure I)',
    summary:
      'The three dilated pockets of the aortic root immediately superior to the aortic valve cusps (right, left, and non-coronary sinuses).',
    details: [
      'Standard measurement plane: Parasternal long-axis (PLAX) view measuring maximum inner-edge-to-inner-edge diameter perpendicular to the long axis of the aorta.',
      'Primary diagnostic benchmark for aortic root dilation in Marfan syndrome, Loeys–Dietz syndrome, and bicuspid aortopathy (typically flagged when z ≥ +2.0).',
      'Daubeney Table 1D-2 fit: n = 122, Intercept = 0.7224, Slope = 0.5082, SD = 0.07284, r = 0.98.',
    ],
    links: [
      {
        label: 'Aortic Sinus (Sinuses of Valsalva) Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Aortic_sinus',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines (Aortic Sinuses)',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },

  stj: {
    id: 'stj',
    category: 'Anatomical Structure · Figure J',
    title: 'Sinutubular Junction (Figure J)',
    summary:
      'The circumferential ridge marking the transition between the sinuses of Valsalva and the tubular ascending aorta.',
    details: [
      'Standard measurement plane: Parasternal long-axis (PLAX) view in mid-systole, inner edge to inner edge at the distal boundary of the sinuses.',
      'Effacement or dilation of the STJ contributes to central aortic regurgitation, while narrowing is the hallmark of supravalvar aortic stenosis (e.g., Williams syndrome).',
      'Daubeney Table 1D-2 fit: n = 85, Intercept = 0.5417, Slope = 0.5490, SD = 0.08856, r = 0.98.',
    ],
    links: [
      {
        label: 'Sinotubular Junction Anatomy',
        source: 'Wikipedia',
        url: 'https://en.wikipedia.org/wiki/Sinotubular_junction',
      },
      {
        label: 'ASE Pediatric Quantification Guidelines',
        source: 'PubMed · PMID 20451803',
        url: 'https://pubmed.ncbi.nlm.nih.gov/20451803/',
      },
    ],
  },
};

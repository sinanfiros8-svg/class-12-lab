// Salt Analysis Scheme Dataset — derived strictly from the 4-page Scheme of Salt Analysis PDF
// Observation kinds:
//   'ppt' | 'ppt-curdy' | 'ppt-gel' | 'ppt-spangles' -> colored precipitate dot/cluster ONLY for precipitates
//   'smell'    -> olfactory scent waves
//   'gas'      -> rising gas bubbles / plume
//   'fumes'    -> fuming vapour waves (with smell)
//   'flame'    -> Bunsen flame silhouette
//   'ash'      -> charred filter-paper ash icon
//   'solution' -> coloured solution meniscus tube
//   'ring'     -> two-layer brown ring test tube
//   'none'     -> colourless / no precipitate / no reaction (minimal dash, no colored dot)

window.SALT_DATA = {
  preliminary: {
    id: 'preliminary',
    title: 'Preliminary Analysis',
    subtitle: 'Part I · Dry tests performed first before wet analysis.',
    steps: [
      {
        id: 'prelim-1',
        no: '01',
        shortReagent: 'Salt Appearance',
        reagentFormula: 'Visual check',
        experiment: 'Colour and appearance of the salt is noted.',
        branches: [
          {
            obsKind: 'none',
            shortObs: 'Colourless',
            observation: 'Colourless',
            inference: 'Absence of Cu²⁺, Mn²⁺, etc.',
            isPositive: false,
            colorHex: '#94a3b8'
          }
        ]
      },
      {
        id: 'prelim-2',
        no: '02',
        shortReagent: 'Flame Test',
        reagentFormula: 'Salt + conc. HCl → Flame',
        experiment: 'A little of the salt is made into a paste with conc. HCl in a watch glass. A small quantity of the paste is brought to a non-luminous flame using a glass rod.',
        branches: [
          {
            obsKind: 'flame',
            shortObs: 'Pale green flame',
            observation: 'A pale green coloured flame',
            inference: 'Presence of barium (Ba²⁺)',
            isPositive: true,
            ionSymbol: 'Ba²⁺',
            confirmatoryGroup: 'group-5',
            colorHex: '#86efac'
          },
          {
            obsKind: 'flame',
            shortObs: 'Brick red flame',
            observation: 'A brick red coloured flame',
            inference: 'Presence of calcium (Ca²⁺)',
            isPositive: true,
            ionSymbol: 'Ca²⁺',
            confirmatoryGroup: 'group-5',
            colorHex: '#fb7185'
          },
          {
            obsKind: 'none',
            shortObs: 'No characteristic flame',
            observation: 'No characteristic flame',
            inference: 'Absence of Ba²⁺, Ca²⁺',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'prelim-3',
        no: '03',
        shortReagent: 'Ash Test',
        reagentFormula: 'Salt + conc. HNO₃ + Co(NO₃)₂ → Burn',
        experiment: 'A little of the salt is boiled with 1 mL conc. HNO₃ and a few drops of cobalt nitrate solution. A piece of filter paper is dipped in this solution and burned to ash.',
        branches: [
          {
            obsKind: 'ash',
            shortObs: 'Blue ash',
            observation: 'A blue ash',
            inference: 'Presence of Al³⁺',
            isPositive: true,
            ionSymbol: 'Al³⁺',
            confirmatoryGroup: 'group-3',
            colorHex: '#60a5fa'
          },
          {
            obsKind: 'ash',
            shortObs: 'Green ash',
            observation: 'A green ash',
            inference: 'Presence of Zn²⁺',
            isPositive: true,
            ionSymbol: 'Zn²⁺',
            confirmatoryGroup: 'group-4',
            colorHex: '#4ade80'
          },
          {
            obsKind: 'ash',
            shortObs: 'Light pink ash',
            observation: 'A light pink ash',
            inference: 'Presence of Mg²⁺',
            isPositive: true,
            ionSymbol: 'Mg²⁺',
            confirmatoryGroup: 'group-6',
            colorHex: '#f472b6'
          },
          {
            obsKind: 'none',
            shortObs: 'No characteristic colour to ash',
            observation: 'No characteristic colour to ash',
            inference: 'Absence of Al³⁺, Zn²⁺, Mg²⁺',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      }
    ]
  },

  anion: {
    id: 'anion',
    title: 'Analysis of Anion',
    subtitle: 'Part II · Follow sequentially 01 → 05; confirm whichever anion tests positive.',
    steps: [
      {
        id: 'anion-1',
        no: '01',
        shortReagent: 'Salt + dil. HCl',
        reagentFormula: 'dil. HCl',
        experiment: 'To a little of the salt, dilute hydrochloric acid (dil. HCl) is added.',
        branches: [
          {
            obsKind: 'gas',
            shortObs: 'Brisk effervescence (colourless, odourless gas)',
            observation: 'Brisk effervescence with the evolution of a colourless, odourless gas.',
            inference: 'Presence of carbonate',
            isPositive: true,
            ionSymbol: 'CO₃²⁻',
            confirmatoryKey: 'carbonate',
            colorHex: '#e2e8f0'
          },
          {
            obsKind: 'none',
            shortObs: 'No brisk effervescence',
            observation: 'No brisk effervescence.',
            inference: 'Absence of carbonate',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'anion-2',
        no: '02',
        shortReagent: 'Salt + dil. H₂SO₄ (rub)',
        reagentFormula: 'Watch glass · dil. H₂SO₄',
        experiment: 'A little of the salt is rubbed with dilute sulphuric acid (dil. H₂SO₄) in a watch glass.',
        branches: [
          {
            obsKind: 'smell',
            shortObs: 'Vinegar smell',
            observation: 'Vinegar smell',
            inference: 'Presence of acetate',
            isPositive: true,
            ionSymbol: 'CH₃COO⁻',
            confirmatoryKey: 'acetate',
            colorHex: '#fbbf24'
          },
          {
            obsKind: 'none',
            shortObs: 'No vinegar smell',
            observation: 'No vinegar smell',
            inference: 'Absence of acetate',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'anion-3',
        no: '03',
        shortReagent: 'Salt + conc. H₂SO₄',
        reagentFormula: 'conc. H₂SO₄ + NH₄OH rod',
        experiment: 'To a little of the salt, conc. sulphuric acid (conc. H₂SO₄) is added.',
        branches: [
          {
            obsKind: 'fumes',
            shortObs: 'Pungent gas + dense white fumes with NH₄OH',
            observation: 'A pungent smelling fuming gas which gives dense white fumes when a glass rod dipped in ammonium hydroxide is shown at the mouth of the test tube.',
            inference: 'Presence of chloride',
            isPositive: true,
            ionSymbol: 'Cl⁻',
            confirmatoryKey: 'chloride',
            colorHex: '#e2e8f0'
          },
          {
            obsKind: 'none',
            shortObs: 'No characteristic reaction',
            observation: 'No characteristic reaction.',
            inference: 'Absence of chloride',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'anion-4',
        no: '04',
        shortReagent: 'Salt + conc. H₂SO₄ + paper ball',
        reagentFormula: 'Boil with conc. H₂SO₄ + paper ball',
        experiment: 'A little of the salt is boiled with conc. sulphuric acid and a piece of paper ball is added.',
        branches: [
          {
            obsKind: 'gas',
            shortObs: 'Plenty of brown gas',
            observation: 'Plenty of brown gas is produced.',
            inference: 'Presence of nitrate',
            isPositive: true,
            ionSymbol: 'NO₃⁻',
            confirmatoryKey: 'nitrate',
            colorHex: '#d97706'
          },
          {
            obsKind: 'none',
            shortObs: 'No brown gas',
            observation: 'No brown gas.',
            inference: 'Absence of nitrate',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'anion-5',
        no: '05',
        shortReagent: 'Salt soln + dil. HCl + BaCl₂',
        reagentFormula: 'dil. HCl + BaCl₂ solution',
        experiment: 'To a little of the salt solution, dil. HCl and barium chloride (BaCl₂) solution are added.',
        branches: [
          {
            obsKind: 'ppt',
            shortObs: 'White precipitate',
            observation: 'A white precipitate is formed.',
            inference: 'Presence of sulphate',
            isPositive: true,
            ionSymbol: 'SO₄²⁻',
            confirmatoryKey: 'sulphate',
            colorHex: '#f8fafc'
          },
          {
            obsKind: 'none',
            shortObs: 'No white precipitate',
            observation: 'No white precipitate.',
            inference: 'Absence of sulphate',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      }
    ],

    confirmatory: [
      {
        key: 'carbonate',
        title: 'Confirmatory Test for Carbonate',
        ionSymbol: 'CO₃²⁻',
        shortReagent: 'Salt soln + BaCl₂',
        experiment: 'To a little of the salt solution, barium chloride (BaCl₂) solution is added.',
        obsKind: 'ppt',
        shortObs: 'White ppt (soluble in dil. HCl)',
        observation: 'A white precipitate soluble in dil. HCl is formed.',
        inference: 'Presence of carbonate is confirmed.',
        colorHex: '#f8fafc'
      },
      {
        key: 'acetate',
        title: 'Confirmatory Test for Acetate',
        ionSymbol: 'CH₃COO⁻',
        shortReagent: 'Salt soln + neutral FeCl₃',
        experiment: 'To a little of the salt solution, neutral ferric chloride (FeCl₃) solution is added.',
        obsKind: 'solution',
        shortObs: 'Red coloured solution',
        observation: 'A red coloured solution is obtained.',
        inference: 'Presence of acetate is confirmed.',
        colorHex: '#ef4444'
      },
      {
        key: 'chloride',
        title: 'Confirmatory Test for Chloride',
        ionSymbol: 'Cl⁻',
        shortReagent: 'Salt soln + dil. HNO₃ + AgNO₃',
        experiment: 'To a little of the salt solution, a few drops of dilute nitric acid (dil. HNO₃) and silver nitrate (AgNO₃) solution are added.',
        obsKind: 'ppt-curdy',
        shortObs: 'White curdy ppt (soluble in excess NH₄OH)',
        observation: 'White curdy precipitate soluble in excess ammonium hydroxide is formed.',
        inference: 'Presence of chloride is confirmed.',
        colorHex: '#f8fafc'
      },
      {
        key: 'nitrate',
        title: 'Confirmatory Test for Nitrate',
        ionSymbol: 'NO₃⁻',
        shortReagent: 'Brown ring test · FeSO₄ + side conc. H₂SO₄',
        experiment: 'Brown ring test: A little of the salt solution is mixed with an equal volume of freshly prepared ferrous sulphate (FeSO₄) solution and shaken well. Conc. sulphuric acid (H₂SO₄) is then added carefully to this mixture along the side of the test tube without shaking.',
        obsKind: 'ring',
        shortObs: 'Brown ring at junction of two layers',
        observation: 'A brown ring is formed at the junction of the two layers.',
        inference: 'Presence of nitrate is confirmed.',
        colorHex: '#b45309'
      },
      {
        key: 'sulphate',
        title: 'Confirmatory Test for Sulphate',
        ionSymbol: 'SO₄²⁻',
        shortReagent: 'Salt soln + dil. acetic acid + lead acetate',
        experiment: 'To a little of the salt solution, dilute acetic acid and lead acetate solution are added.',
        obsKind: 'ppt',
        shortObs: 'White ppt (soluble in ammonium acetate)',
        observation: 'A white precipitate soluble in ammonium acetate is formed.',
        inference: 'Presence of sulphate is confirmed.',
        colorHex: '#f8fafc'
      }
    ]
  },

  cation: {
    id: 'cation',
    title: 'Identification of Cation Group',
    subtitle: 'Part III · Test groups strictly from Group 0 → VI; stop at the positive group and run its analysis.',
    steps: [
      {
        id: 'cation-0',
        no: '01',
        groupTitle: 'Group 0',
        shortReagent: 'Salt soln + Na₂CO₃',
        reagentFormula: 'Sodium carbonate solution',
        experiment: 'To a little of the salt solution, sodium carbonate solution (Na₂CO₃) is added.',
        branches: [
          {
            obsKind: 'none',
            shortObs: 'No precipitate is formed',
            observation: 'No precipitate is formed',
            inference: 'Presence of zero group (Ammonium)',
            isPositive: true,
            ionSymbol: 'NH₄⁺',
            confirmatoryGroup: 'group-0',
            colorHex: '#e2e8f0'
          },
          {
            obsKind: 'ppt',
            shortObs: 'A precipitate is formed',
            observation: 'A precipitate is formed',
            inference: 'Absence of zero group',
            isPositive: false,
            colorHex: '#cbd5e1'
          }
        ]
      },
      {
        id: 'cation-1',
        no: '02',
        groupTitle: 'Group I',
        shortReagent: 'Salt soln + dil. HCl',
        reagentFormula: 'Dilute hydrochloric acid',
        experiment: 'To a little of the salt solution, dilute hydrochloric acid (dil. HCl) is added.',
        branches: [
          {
            obsKind: 'ppt',
            shortObs: 'White precipitate',
            observation: 'A white precipitate is formed',
            inference: 'Presence of first group (Lead)',
            isPositive: true,
            ionSymbol: 'Pb²⁺',
            confirmatoryGroup: 'group-1',
            colorHex: '#f8fafc'
          },
          {
            obsKind: 'none',
            shortObs: 'No precipitate',
            observation: 'No precipitate',
            inference: 'Absence of first group',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'cation-2',
        no: '03',
        groupTitle: 'Group II',
        shortReagent: 'Salt soln + dil. HCl + H₂S gas',
        reagentFormula: 'dil. HCl + H₂S gas',
        experiment: 'To a little of the salt solution, dilute hydrochloric acid is added and hydrogen sulphide gas (H₂S) is passed.',
        branches: [
          {
            obsKind: 'ppt',
            shortObs: 'Black precipitate',
            observation: 'A black precipitate is formed',
            inference: 'Presence of second group (Copper)',
            isPositive: true,
            ionSymbol: 'Cu²⁺',
            confirmatoryGroup: 'group-2',
            colorHex: '#1e293b',
            pptRing: '#94a3b8'
          },
          {
            obsKind: 'none',
            shortObs: 'No precipitate',
            observation: 'No precipitate',
            inference: 'Absence of second group',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'cation-3',
        no: '04',
        groupTitle: 'Group III',
        shortReagent: 'Salt soln + solid NH₄Cl + excess NH₄OH',
        reagentFormula: 'NH₄Cl (s) + excess NH₄OH',
        experiment: 'To a little of the salt solution, solid ammonium chloride (NH₄Cl) and excess ammonium hydroxide (NH₄OH) are added.',
        branches: [
          {
            obsKind: 'ppt-gel',
            shortObs: 'White gelatinous precipitate',
            observation: 'A white gelatinous precipitate is formed',
            inference: 'Presence of third group (Aluminium)',
            isPositive: true,
            ionSymbol: 'Al³⁺',
            confirmatoryGroup: 'group-3',
            colorHex: '#e0f2fe'
          },
          {
            obsKind: 'none',
            shortObs: 'No precipitate',
            observation: 'No precipitate',
            inference: 'Absence of third group',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'cation-4',
        no: '05',
        groupTitle: 'Group IV',
        shortReagent: 'Salt soln + NH₄Cl + NH₄OH + H₂S gas',
        reagentFormula: 'NH₄Cl (s) + NH₄OH + H₂S',
        experiment: 'To a little of the salt solution, solid ammonium chloride and ammonium hydroxide are added and hydrogen sulphide (H₂S) gas is passed.',
        branches: [
          {
            obsKind: 'ppt',
            shortObs: 'White precipitate',
            observation: 'A white precipitate is formed',
            inference: 'Presence of fourth group (Zinc)',
            isPositive: true,
            ionSymbol: 'Zn²⁺',
            confirmatoryGroup: 'group-4',
            colorHex: '#f8fafc'
          },
          {
            obsKind: 'none',
            shortObs: 'No precipitate',
            observation: 'No precipitate',
            inference: 'Absence of fourth group',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'cation-5',
        no: '06',
        groupTitle: 'Group V',
        shortReagent: 'Salt soln + NH₄Cl + NH₄OH + (NH₄)₂CO₃',
        reagentFormula: 'NH₄Cl + NH₄OH + (NH₄)₂CO₃',
        experiment: 'To a little of the salt solution, ammonium chloride, ammonium hydroxide, and ammonium carbonate solution are added.',
        branches: [
          {
            obsKind: 'ppt',
            shortObs: 'White precipitate',
            observation: 'A white precipitate is formed',
            inference: 'Presence of fifth group (Barium and Calcium)',
            isPositive: true,
            ionSymbol: 'Ba²⁺ / Ca²⁺',
            confirmatoryGroup: 'group-5',
            colorHex: '#f8fafc'
          },
          {
            obsKind: 'none',
            shortObs: 'No precipitate',
            observation: 'No precipitate',
            inference: 'Absence of fifth group',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      },
      {
        id: 'cation-6',
        no: '07',
        groupTitle: 'Group VI',
        shortReagent: 'Salt soln + NH₄Cl + NH₄OH + Na₂HPO₄',
        reagentFormula: 'NH₄Cl + NH₄OH + Na₂HPO₄',
        experiment: 'To a little of the salt solution, ammonium chloride, ammonium hydroxide, and disodium hydrogen phosphate (Na₂HPO₄) solution are added.',
        branches: [
          {
            obsKind: 'ppt',
            shortObs: 'White precipitate',
            observation: 'A white precipitate is formed',
            inference: 'Presence of sixth group (Magnesium)',
            isPositive: true,
            ionSymbol: 'Mg²⁺',
            confirmatoryGroup: 'group-6',
            colorHex: '#f8fafc'
          },
          {
            obsKind: 'none',
            shortObs: 'No precipitate',
            observation: 'No precipitate',
            inference: 'Absence of sixth group',
            isPositive: false,
            colorHex: '#71717a'
          }
        ]
      }
    ],

    groups: [
      {
        key: 'group-0',
        title: 'Analysis of Group Zero (Ammonium)',
        ionSymbol: 'NH₄⁺',
        tests: [
          {
            no: '01',
            shortReagent: 'Salt soln + NaOH (warm)',
            experiment: 'To a little of the salt solution, sodium hydroxide solution (NaOH) is added and warmed.',
            branches: [
              {
                obsKind: 'fumes',
                shortObs: 'Ammonia smell + dense white fumes with conc. HCl rod',
                observation: 'A gas with smell of ammonia which gives dense white fumes when a glass rod dipped in conc. HCl is shown.',
                inference: 'Presence of ammonium is identified.',
                isPositive: true,
                colorHex: '#e2e8f0'
              }
            ]
          },
          {
            no: '02',
            shortReagent: 'Salt soln + Nessler’s reagent',
            experiment: 'To a little of the salt solution, Nessler’s reagent is added.',
            branches: [
              {
                obsKind: 'ppt',
                shortObs: 'Brown precipitate',
                observation: 'A brown precipitate is formed.',
                inference: 'Presence of ammonium is confirmed.',
                isPositive: true,
                colorHex: '#b45309'
              }
            ]
          }
        ]
      },
      {
        key: 'group-1',
        title: 'Analysis of First Group (Lead)',
        ionSymbol: 'Pb²⁺',
        tests: [
          {
            no: '01',
            shortReagent: 'Salt soln + dil. acetic acid + K₂CrO₄',
            experiment: 'To a little of the salt solution, dilute acetic acid and potassium chromate (K₂CrO₄) solution are added.',
            branches: [
              {
                obsKind: 'ppt',
                shortObs: 'Yellow precipitate',
                observation: 'Yellow precipitate',
                inference: 'Presence of lead is identified.',
                isPositive: true,
                colorHex: '#facc15'
              }
            ]
          },
          {
            no: '02',
            shortReagent: 'Salt soln + KI (heat & cool)',
            experiment: 'To a little of the salt solution, potassium iodide (KI) solution is added.',
            branches: [
              {
                obsKind: 'ppt-spangles',
                shortObs: 'Yellow ppt (hot soluble) → golden spangles on cooling',
                observation: 'Yellow precipitate soluble in hot water and reappears as golden spangles on cooling.',
                inference: 'Presence of lead is confirmed.',
                isPositive: true,
                colorHex: '#eab308'
              }
            ]
          }
        ]
      },
      {
        key: 'group-2',
        title: 'Second Group (Copper)',
        ionSymbol: 'Cu²⁺',
        tests: [
          {
            no: '01',
            shortReagent: 'Salt soln + dil. HCl + H₂S gas',
            experiment: 'From Group Identification Step 3: To a little of the salt solution, dilute hydrochloric acid is added and hydrogen sulphide gas (H₂S) is passed.',
            branches: [
              {
                obsKind: 'ppt',
                shortObs: 'Black precipitate',
                observation: 'A black precipitate is formed',
                inference: 'Presence of second group (Copper)',
                isPositive: true,
                colorHex: '#1e293b',
                pptRing: '#94a3b8'
              }
            ]
          }
        ]
      },
      {
        key: 'group-3',
        title: 'Analysis of Third Group (Aluminium)',
        ionSymbol: 'Al³⁺',
        tests: [
          {
            no: '01',
            shortReagent: 'Salt soln + NaOH (drop by drop)',
            experiment: 'To a little of the salt solution, sodium hydroxide (NaOH) solution is added drop by drop.',
            branches: [
              {
                obsKind: 'ppt-gel',
                shortObs: 'White gelatinous ppt (soluble in excess NaOH)',
                observation: 'A white gelatinous precipitate soluble in excess of sodium hydroxide.',
                inference: 'Presence of aluminium is identified.',
                isPositive: true,
                colorHex: '#e0f2fe'
              }
            ]
          },
          {
            no: '02',
            shortReagent: 'Ash test (conc. HNO₃ + Co(NO₃)₂)',
            experiment: 'Ash test: A little of the salt is boiled with 1 mL conc. HNO₃ and a few drops of cobalt nitrate solution. A piece of filter paper is dipped in this solution and burned to ash.',
            branches: [
              {
                obsKind: 'ash',
                shortObs: 'Blue ash',
                observation: 'Blue ash',
                inference: 'Presence of aluminium is confirmed.',
                isPositive: true,
                colorHex: '#60a5fa'
              }
            ]
          }
        ]
      },
      {
        key: 'group-4',
        title: 'Analysis of Fourth Group (Zinc)',
        ionSymbol: 'Zn²⁺',
        tests: [
          {
            no: '01',
            shortReagent: 'Salt soln + NaOH (drop by drop)',
            experiment: 'To a little of the salt solution, sodium hydroxide (NaOH) solution is added drop by drop.',
            branches: [
              {
                obsKind: 'ppt',
                shortObs: 'White ppt (soluble in excess NaOH)',
                observation: 'A white precipitate soluble in excess of sodium hydroxide.',
                inference: 'Presence of zinc is identified.',
                isPositive: true,
                colorHex: '#f8fafc'
              }
            ]
          },
          {
            no: '02',
            shortReagent: 'Ash test (conc. HNO₃ + Co(NO₃)₂)',
            experiment: 'Ash test: A little of the salt is boiled with 1 mL conc. HNO₃ and a few drops of cobalt nitrate solution. A piece of filter paper is dipped in this solution and burned to ash.',
            branches: [
              {
                obsKind: 'ash',
                shortObs: 'Green ash',
                observation: 'Green ash',
                inference: 'Presence of zinc is confirmed.',
                isPositive: true,
                colorHex: '#4ade80'
              }
            ]
          }
        ]
      },
      {
        key: 'group-5',
        title: 'Analysis of Fifth Group (Barium and Calcium)',
        ionSymbol: 'Ba²⁺ · Ca²⁺',
        tests: [
          {
            no: '01',
            shortReagent: 'Salt soln + dil. acetic acid + K₂CrO₄',
            experiment: 'To a little of the salt solution, dilute acetic acid and potassium chromate (K₂CrO₄) solution are added.',
            branches: [
              {
                obsKind: 'ppt',
                shortObs: 'Yellow precipitate',
                observation: 'Yellow precipitate',
                inference: 'Presence of barium is identified',
                isPositive: true,
                colorHex: '#facc15'
              },
              {
                obsKind: 'none',
                shortObs: 'No yellow precipitate',
                observation: 'No yellow precipitate',
                inference: 'Absence of barium',
                isPositive: false,
                colorHex: '#71717a'
              }
            ]
          },
          {
            no: '02',
            shortReagent: 'Salt soln + NH₄Cl + NH₄OH + (NH₄)₂C₂O₄',
            experiment: 'To a little of the salt solution, ammonium chloride, ammonium hydroxide, and ammonium oxalate solutions are added.',
            branches: [
              {
                obsKind: 'ppt',
                shortObs: 'White precipitate',
                observation: 'White precipitate',
                inference: 'Presence of calcium is identified.',
                isPositive: true,
                colorHex: '#f8fafc'
              }
            ]
          },
          {
            no: '03',
            shortReagent: 'Flame test (conc. HCl paste)',
            experiment: 'Flame test: A little of the salt is made into a paste with conc. HCl in a watch glass. A small quantity of the paste is brought to a non-luminous flame using a glass rod.',
            branches: [
              {
                obsKind: 'flame',
                shortObs: 'Pale green flame',
                observation: 'A pale green coloured flame',
                inference: 'Presence of barium is confirmed',
                isPositive: true,
                colorHex: '#86efac'
              },
              {
                obsKind: 'flame',
                shortObs: 'Brick red flame',
                observation: 'A brick red coloured flame',
                inference: 'Presence of calcium is confirmed',
                isPositive: true,
                colorHex: '#fb7185'
              }
            ]
          }
        ]
      },
      {
        key: 'group-6',
        title: 'Analysis of Sixth Group (Magnesium)',
        ionSymbol: 'Mg²⁺',
        tests: [
          {
            no: '01',
            shortReagent: 'Salt soln + Magneson + excess NaOH',
            experiment: 'To a little of the salt solution, Magneson reagent and excess sodium hydroxide (NaOH) are added.',
            branches: [
              {
                obsKind: 'ppt',
                shortObs: 'Blue precipitate',
                observation: 'Blue precipitate',
                inference: 'Presence of magnesium is identified.',
                isPositive: true,
                colorHex: '#3b82f6'
              }
            ]
          },
          {
            no: '02',
            shortReagent: 'Ash test (conc. HNO₃ + Co(NO₃)₂)',
            experiment: 'Ash test: A little of the salt is boiled with 1 mL conc. HNO₃ and a few drops of cobalt nitrate solution. A piece of filter paper is dipped in this solution and burned to ash.',
            branches: [
              {
                obsKind: 'ash',
                shortObs: 'Light pink ash',
                observation: 'A light pink ash',
                inference: 'Presence of magnesium is confirmed.',
                isPositive: true,
                colorHex: '#f472b6'
              }
            ]
          }
        ]
      }
    ]
  },

  tips: {
    id: 'tips',
    title: 'Exam Shortcuts & Skip Matrix',
    subtitle: 'Highlighted high-yield rules: once an anion is confirmed, skip incompatible cation groups immediately.',
    universalRule: 'Assuming a colourless salt, Group II (Cu²⁺) is always skipped.',
    cationGroups: [
      { id: '0',   label: 'GRP 0',   ion: 'NH₄⁺' },
      { id: 'I',   label: 'GRP I',   ion: 'Pb²⁺' },
      { id: 'II',  label: 'GRP II',  ion: 'Cu²⁺' },
      { id: 'III', label: 'GRP III', ion: 'Al³⁺' },
      { id: 'IV',  label: 'GRP IV',  ion: 'Zn²⁺' },
      { id: 'V',   label: 'GRP V',   ion: 'Ba²⁺ · Ca²⁺' },
      { id: 'VI',  label: 'GRP VI',  ion: 'Mg²⁺' }
    ],
    skipMatrix: [
      {
        no: '01',
        anion: 'Carbonate',
        ionSymbol: 'CO₃²⁻',
        skipGroups: ['II', 'III'],
        checkGroups: ['0', 'I', 'IV', 'V', 'VI'],
        commonGroups: [],
        groupOverrides: {
          '0':  { cls: 'is-direct', lbl: 'SOLUBLE ONLY' },
          'I':  { cls: 'is-check',  lbl: 'INSOL. (RARE)' },
          'IV': { cls: 'is-check',  lbl: 'INSOLUBLE' },
          'V':  { cls: 'is-common', lbl: '★ Ca²⁺ COMMON' },
          'VI': { cls: 'is-check',  lbl: 'INSOLUBLE' }
        },
        skipText: 'Group II (Cu²⁺), Group III (Al³⁺)',
        checkText: 'Use solubility shortcut below',
        commonNote: 'Water-soluble: NH₄⁺ · Insoluble: Ca²⁺ (most common)',
        solubilityFork: [
          {
            branch: 'Water-soluble',
            skip: 'Skip Groups I–VI',
            target: 'Group 0 (NH₄⁺)',
            isDirect: true
          },
          {
            branch: 'Water-insoluble',
            skip: 'Skip Group 0 only',
            target: 'Check Groups IV, V, VI (most commonly Ca²⁺; PbCO₃ is rare)',
            isDirect: false
          }
        ]
      },
      {
        no: '02',
        anion: 'Acetate',
        ionSymbol: 'CH₃COO⁻',
        skipGroups: ['II', 'III'],
        checkGroups: ['0', 'I', 'IV', 'V', 'VI'],
        commonGroups: ['0', 'I'],
        skipText: 'Group II (Cu²⁺), Group III (Al³⁺)',
        checkText: 'Groups 0, I, IV, V, VI',
        commonNote: 'Most common: NH₄⁺, Pb²⁺'
      },
      {
        no: '03',
        anion: 'Chloride',
        ionSymbol: 'Cl⁻',
        skipGroups: ['I', 'II'],
        checkGroups: ['0', 'III', 'IV', 'V', 'VI'],
        commonGroups: ['0', 'V', 'VI'],
        skipText: 'Group I (Pb²⁺), Group II (Cu²⁺)',
        checkText: 'Groups 0, III, IV, V, VI',
        commonNote: 'Most common: NH₄⁺, Ba²⁺, Mg²⁺'
      },
      {
        no: '04',
        anion: 'Nitrate',
        ionSymbol: 'NO₃⁻',
        skipGroups: ['II'],
        checkGroups: ['0', 'I', 'III', 'IV', 'V', 'VI'],
        commonGroups: ['0', 'I', 'III', 'V', 'VI'],
        skipText: 'Group II (Cu²⁺) only (no colourless group is excluded)',
        checkText: 'Groups 0, I, III, IV, V, VI',
        commonNote: 'Most common: NH₄⁺, Pb²⁺, Al³⁺, Ba²⁺, Mg²⁺'
      },
      {
        no: '05',
        anion: 'Sulphate',
        ionSymbol: 'SO₄²⁻',
        skipGroups: ['I', 'II', 'V'],
        checkGroups: ['0', 'III', 'IV', 'VI'],
        commonGroups: ['0', 'III', 'IV', 'VI'],
        skipText: 'Group I (Pb²⁺), Group II (Cu²⁺), Group V (Ba²⁺, Ca²⁺)',
        checkText: 'Groups 0, III, IV, VI only',
        commonNote: 'Most common: Al³⁺, Zn²⁺, Mg²⁺, NH₄⁺'
      }
    ],
    anionLadder: [
      {
        no: '01',
        tier: 'WEAK ACID',
        tierTone: 'weak',
        reagent: 'dil. HCl',
        obsKind: 'gas',
        colorHex: '#e2e8f0',
        cue: 'Fizz',
        ionSymbol: 'CO₃²⁻',
        anionName: 'Carbonate'
      },
      {
        no: '02',
        tier: 'WEAK ACID',
        tierTone: 'weak',
        reagent: 'dil. H₂SO₄ (rub)',
        obsKind: 'smell',
        colorHex: '#fbbf24',
        cue: 'Vinegar',
        ionSymbol: 'CH₃COO⁻',
        anionName: 'Acetate'
      },
      {
        no: '03',
        tier: 'STRONG ACID',
        tierTone: 'strong',
        reagent: 'conc. H₂SO₄',
        obsKind: 'fumes',
        colorHex: '#e2e8f0',
        cue: 'White fumes with NH₄OH rod',
        ionSymbol: 'Cl⁻',
        anionName: 'Chloride'
      },
      {
        no: '04',
        tier: 'STRONG ACID',
        tierTone: 'strong',
        reagent: 'conc. H₂SO₄ + paper ball',
        obsKind: 'gas',
        colorHex: '#d97706',
        cue: 'Brown gas',
        ionSymbol: 'NO₃⁻',
        anionName: 'Nitrate'
      },
      {
        no: '05',
        tier: 'SOLUTION',
        tierTone: 'solution',
        reagent: 'Salt solution + dil. HCl + BaCl₂',
        obsKind: 'ppt',
        colorHex: '#f8fafc',
        cue: 'White ppt',
        ionSymbol: 'SO₄²⁻',
        anionName: 'Sulphate'
      }
    ]
  }
};

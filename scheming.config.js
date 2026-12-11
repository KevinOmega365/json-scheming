// Config file for the scheming CLI. Paths are relative to this file.
export default {
    input: './data/input/endpoint_configs.json',
    kindField: 'StepType',
    idFields: ['StepRef'],
    schemas: './src/js/schema',
    enrichment: './src/enrichment',

    // Customer, contractor and field names that enrich replaces in the examples it harvests,
    // after URLs, e-mail addresses and GUIDs. Each is [/pattern/g, 'replacement']; the replacement
    // takes the case of the match. (?<![a-z]) and (?![a-z]) keep a name from matching inside a word.
    anonymize: [
        // The customer
        [/aker[\s_-]?bp/gi, 'GloboCorp'],
        [/(?<![a-z])aker(?=[\s_-]?cdf)/gi, 'GloboCorp'],
        [/(?<![a-z])abp(?![a-z])/gi, 'GC'],
        // Other companies
        [/aker[\s_-]?solutions|(?<![a-z])akso(?![a-z])/gi, 'Acme'],
        [/(?<![a-z])aibel(?![a-z])/gi, 'Acme'],
        [/(?<![a-z])nov(?![a-z])/gi, 'Acme'],
        [/(?<![a-z])apply(?![a-z])/gi, 'Acme'],
        [/subsea[\s_-]?alliance/gi, 'Acme Alliance'],
        // Fields and their codes
        [/yggdrasil/gi, 'Atlantis'],
        [/ivar[\s_-]?aasen/gi, 'Avalon'],
        [/valhall/gi, 'Olympus'],
        [/alvheim/gi, 'Elysium'],
        [/skarv/gi, 'Arcadia'],
        [/(?<![A-Za-z])YGG(?![A-Za-z])/g, 'ATL'],
        [/(?<![A-Za-z])IAA(?![A-Za-z])/g, 'AVA'],
        [/(?<![A-Za-z])ALV(?![A-Za-z])/g, 'ELY'],
        [/(?<![A-Za-z])SKA(?![A-Za-z])/g, 'ARC'],
        [/(?<=\/)VAL(?=\/)/g, 'OLY'], // only as a path segment: VAL also abbreviates "value"
    ],
}

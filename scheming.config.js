// Config file for the scheming CLI. Paths are relative to this file.
export default {
    input: './data/input/endpoint_configs.json',
    kindField: 'StepType',
    idFields: ['StepRef'],
    schemas: './src/js/schema',
    enrichment: './src/enrichment',
}

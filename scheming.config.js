// Mapping file for the scheming CLI. Paths are relative to this file.
export default {
    input: './data/input/endpoint_configs.json',
    kindField: 'StepType',
    idFields: ['QuerySystem', 'QueryName'],
    mappings: [
        { kind: 'API / Query request', field: 'EndpointConfig', schema: './src/js/schema/api_rest_request_schema.js' },
        { kind: 'API / File request', field: 'EndpointConfig', schema: './src/js/schema/api_file_request_schema.js' },
        // StepConfig: add an entry per kind once a schema module exists, e.g.
        // { kind: 'API / Query request', field: 'StepConfig', schema: './src/js/schema/step_config_schema.js' },
    ],
}

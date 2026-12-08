// Mapping file for the scheming CLI. Paths are relative to this file.
export default {
    input: './data/input/endpoint_configs.json',
    kindField: 'StepType',
    idFields: ['QuerySystem', 'QueryName'],
    mappings: [
        { kind: 'API / Query request', field: 'EndpointConfig', schema: './src/js/schema/api_rest_request_schema.js' },
        { kind: 'API / File request', field: 'EndpointConfig', schema: './src/js/schema/api_file_request_schema.js' },
        { kind: 'Stored Procedure', field: 'StepConfig', schema: './src/js/schema/step_stored_procedure_schema.js' },
    ],
}

/*
All step types

- [x] API / Query request
- [ ] Insert file (filestore)
- [ ] Import file (JSON)
- [ ] Import file (XML)
- [ ] Truncate table
- [ ] Trigger pipeline
- [ ] Assign Actions
- [ ] Commit Actions
- [x] API / File request
- [o] Stored Procedure
- [ ] FTP / Delete file
- [ ] Custom

*/
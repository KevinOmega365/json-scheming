// Mapping file for the scheming CLI. Paths are relative to this file.
export default {
    input: './data/input/endpoint_configs.json',
    kindField: 'StepType',
    idFields: ['StepRef'],
    mappings: [
        { kind: 'API / Query request', field: 'EndpointConfig', schema: './src/js/schema/endpoint_api_rest_request_schema.js' },
        { kind: 'API / File request', field: 'EndpointConfig', schema: './src/js/schema/endpoint_api_file_request_schema.js' },
        { kind: 'Stored Procedure', field: 'StepConfig', schema: './src/js/schema/step_stored_procedure_schema.js' },
        { kind: 'Insert file (filestore)', field: 'StepConfig', schema: './src/js/schema/step_insert_file_filestore_schema.js' },
    ],
}

/*
All step types

- [x] API / Query request
- [x] Insert file (filestore)
- [ ] Import file (JSON)
- [ ] Import file (XML)
- [ ] Truncate table
- [ ] Trigger pipeline
- [ ] Assign Actions
- [ ] Commit Actions
- [x] API / File request
- [x] Stored Procedure
- [ ] FTP / Delete file
- [ ] Custom

*/
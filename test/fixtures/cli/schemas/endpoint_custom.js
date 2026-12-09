import { schemaModule, strictObject } from '../../../../src/js/cli/schema_module.js'

export default schemaModule({
    id: 'endpoint_custom',
    kind: 'Custom',
    field: 'EndpointConfig',
    required: false,
    title: 'Custom endpoint',
    description: 'Fixture schema module',
    schema: strictObject(),
})

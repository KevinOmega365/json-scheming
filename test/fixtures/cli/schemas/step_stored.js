import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../../../../src/js/cli/schema_module.js'

export default schemaModule({
    id: 'step_stored',
    kind: 'Stored',
    field: 'StepConfig',
    title: 'Stored',
    description: 'Fixture schema module',
    schema: strictObject()
        .prop('Procedure', S.string().required())
        .prop('OldProcedure', S.string().description('The procedure, as older configs name it').deprecated()),
})

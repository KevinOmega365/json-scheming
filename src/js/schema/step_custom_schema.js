
///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

/////////////////////////////////////////////////////// field mapping type //

const fieldMapping = strictObject()
    .id('#step_custom.field_mapping')
    .title('Field Mapping')
    .prop('Column', S.string().required())
    .prop('DBColumnName', S.string().required())
    .prop('Source', S.string())
    .prop('Required', S.boolean())
    .prop('RegexPatternMatch', S.string())

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_custom',
    kind: 'Custom',
    field: 'StepConfig',
    title: 'Step Custom',
    description: 'Pipeline step configuration for custom steps that call a .NET facade method',
    schema: strictObject()
        .prop('Assembly', S.string().required())
        .prop('Class', S.string().required())
        .prop('Method', S.string().required())
        .prop('Table', S.string().required())
        .prop('AutoCreateTableView', S.boolean().required())
        .prop('FilesToProcessView', S.string())
        .prop('FilterOnCurrentBatchRef', S.boolean())
        .prop('FieldMappings', S.array().items(fieldMapping))
        .prop('QuerySystem', S.string())
        .prop('QueryName', S.string())
        .prop('QueryMethod', S.string())
        .prop('Filter', S.string())
        .prop('ProjectsToProcessView', S.string()),
})

///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

///////////////////////////////////////////////////////// extra field type //

const extraField = strictObject()
    .id('#step_api_rest_request.extra_field')
    .title('Extra Field')
    .prop('FieldName', S.string().required())
    .prop('FieldValue', S.string().required())

/////////////////////////////////////////////////// query uri segment type //

const queryUriSegment = strictObject()
    .id('#step_api_rest_request.query_uri_segment')
    .title('Query URI Segment')
    .prop('Segment', S.string().required())
    .prop('SegmentValue', S.string().required())

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'step_api_rest_request',
    kind: 'API / Query request',
    field: 'StepConfig',
    title: 'Step API REST Request',
    description: 'Pipeline step configuration for REST API data queries',
    schema: strictObject()
        .prop('QuerySystem', S.string().required())
        .prop('QueryName', S.string().required())
        .prop('Table', S.string().required())
        .prop('AutoCreateTableView', S.boolean())
        .prop('ExtraFields', S.array().items(extraField))
        .prop('QueryUriSegments', S.array().items(queryUriSegment))
        .prop('TestSample', S.boolean())
        .prop('ObjectTypeID', S.string()),
})

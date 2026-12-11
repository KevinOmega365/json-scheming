///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { strictObject } from '../../cli/schema_module.js'

///////////////////////////////////////////// cursorContentJsonPagingHandler //
export const cursorContentJsonPagingHandler = strictObject()
    .id('#CursorContent.JsonPagingHandler')
    .title('Cursor Content JSON Paging')
    .prop('OldType', S.string()) // todo: get rid of this
    .prop('Type',
        S.string()
            .const('CursorContent.JsonPagingHandler')
            .default('CursorContent.JsonPagingHandler')
            .required()
    )
    .prop('CursorValuePath', S.string().required())
    .prop('NextCursorValuePath', S.string().required())

////////////////////////////////////////////// cursorUrlDBQueuePagingHandler //

export const cursorUrlDBQueuePagingHandler = strictObject()
    .id('#CursorUrl.DBQueuePagingHandler')
    .title('Cursor URL DB Queue Paging')
    .prop('OldType', S.string()) // todo: get rid of this
    .prop('Type',
        S.string()
            .const('CursorUrl.DBQueuePagingHandler')
            .default('CursorUrl.DBQueuePagingHandler')
            .required()
    )
    .prop('ViewName', S.string().required())
    .prop('ColumnName', S.string().required())
    .prop('PostStoredProc', S.string())

///////////////////////////////////////////// cursorUrlNextLinkPagingHandler //

export const cursorUrlNextLinkPagingHandler = strictObject()
    .id('#CursorUrl.NextLinkPagingHandler')
    .title('Cursor URL Next Link Paging')
    .prop('OldType', S.string()) // todo: get rid of this
    .prop('Type',
        S.string()
            .const('CursorUrl.NextLinkPagingHandler')
            .default('CursorUrl.NextLinkPagingHandler')
            .required()
    )
    .prop('NextLinkPath', S.string().required())

/////////////////////////////////////////// incrementUrlDefaultPagingHandler //

export const incrementUrlDefaultPagingHandler = strictObject()
    .id('#IncrementUrl.DefaultPagingHandler')
    .title('Increment URL Paging')
    .prop('OldType', S.string()) // todo: get rid of this
    .prop('TargetVariable', S.string().required())
    .prop('Type', S.string()
        .const('IncrementUrl.DefaultPagingHandler')
        .default('IncrementUrl.DefaultPagingHandler')
        .required()
    )
    .prop('ValueIncrement', S.integer())
    .prop('ValueInitial', S.integer())

/////////////////////////////////////////////// noPagingDefaultPagingHandler //

export const noPagingDefaultPagingHandler = strictObject()
    .id('#NoPaging.DefaultPagingHandler')
    .title('No Paging')
    .prop('OldType', S.string()) // todo: get rid of this
    .prop('Type',
        S.string()
            .const('NoPaging.DefaultPagingHandler')
            .default('NoPaging.DefaultPagingHandler')
            .required()
    )

///////////////////////////////////////////////////////////////////////////////
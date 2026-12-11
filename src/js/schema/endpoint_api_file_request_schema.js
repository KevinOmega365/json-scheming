///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { schemaModule, strictObject } from '../cli/schema_module.js'

//////////////////////////////////////////////////////// authenticator types //

const basicAuthenticator = strictObject()
    .id('#BasicAuthenticator')
    .title('Basic Auth')
    .prop('Type',
        S.string()
            .const('Integrations.Interface.RestAPI.AuthenticationHandlers.BasicAuthenticator')
            .default('Integrations.Interface.RestAPI.AuthenticationHandlers.BasicAuthenticator')
            .required()
    )
    .prop('Parameters',
        strictObject()
            .required()
            .prop('username', S.string().required())
            .prop('password', S.string().required())
    )

const oauth2ClientCredentialsAuthenticator = strictObject()
    .id('#OAUTH2ClientCredentialsAuthenticator')
    .title('OAuth 2 Client')
    .prop('Type',
        S.string()
            .const('Integrations.Interface.RestAPI.AuthenticationHandlers.OAUTH2ClientCredentialsAuthenticator')
            .default('Integrations.Interface.RestAPI.AuthenticationHandlers.OAUTH2ClientCredentialsAuthenticator')
            .required()
    )
    .prop('TokenUri', S.string().required())
    .prop('TokenRequestTimeout', S.integer().required())
    .prop('TokenRequestParameters',
        strictObject()
            .required()
            .prop('grant_type', S.string().required())
            .prop('Client_ID', S.string().required())
            .prop('Client_Secret', S.string().required())
            .prop('scope', S.string())
    )

///////////////////////////////////////////////////////// file handler types //

const directUrlFileHandler = strictObject()
    .id('#DirectUrlFileHandler')
    .title('Direct URL File Handler')

    .prop('FileDownloadMaxDegreeOfParallelism', S.integer())
    .prop('FileNameColumnName', S.string())
    .prop('FilesToDownloadViewName', S.string())
    .prop('FilterOnBatchRef', S.boolean())
    .prop('FilterOnGroupRef', S.boolean())
    .prop('FileDownloadURLColumnName', S.string())
    .prop('FilesToDownloadViewColumnNames',
        S.array()
            .items(S.string())
    )
    .prop('ToDownloadViewFilestoreTableColumnMapping',
        S.object()
            .additionalProperties(S.string()) // free string mapping
    )
    .prop('Type',
        S.string()
            .const('Integrations.Interface.RestAPI.FileHandlers.DirectUrlFileHandler')
            .default('Integrations.Interface.RestAPI.FileHandlers.DirectUrlFileHandler')
            .required()
    )

const delegatedUrlFileHandler = strictObject()
    .id('#DelegatedUrlFileHandler')
    .title('Delegated URL File Handler')

    .prop('FileDownloadMaxDegreeOfParallelism', S.integer())
    .prop('FileNameColumnName', S.string())
    .prop('FilesToDownloadViewName', S.string())
    .prop('FilterOnBatchRef', S.boolean())
    .prop('FilterOnGroupRef', S.boolean())
    .prop('LargeFileHandling', strictObject()
        .prop('FileSizeColumnName', S.string().required())
        .prop('LargeFileSizeThresholdBytes', S.integer().required())
        .prop('TempFileFolderName', S.string().required())
    )
    .prop('FilesToDownloadViewColumnNames',
        S.array()
            .items(S.string())
    )
    .prop('RequestBodyTemplate', S.object().required())
    .prop('ToDownloadViewFilestoreTableColumnMapping',
        S.object()
            .additionalProperties(S.string()) // free string mapping
    )
    .prop('Type',
        S.string()
            .const('Integrations.Interface.RestAPI.FileHandlers.DelegatedUrlFileHandler')
            .default('Integrations.Interface.RestAPI.FileHandlers.DelegatedUrlFileHandler')
            .required()
    )

/////////////////////////////////////////////////////// paging handler types //

const noPagingHandler = strictObject()
        .id('#NoPagingHandler')
        .title('No Paging')
        .prop('OldType', S.string()) // todo: get rid of this
        .prop('Type',
            S.string()
                .const('NoPaging.DefaultPagingHandler')
                .default('NoPaging.DefaultPagingHandler')
                .required()
        )

///////////////////////////////////////////////////////////////////// schema //

export default schemaModule({
    id: 'endpoint_api_file_request',
    kind: 'API / File request',
    field: 'EndpointConfig',
    title: 'API File Request',
    description: 'REST API File Downloader Config Schema',
    schema: strictObject()
        .prop(
            'AuthenticationHandlerConfig',
            S.oneOf([basicAuthenticator, oauth2ClientCredentialsAuthenticator])
        )

        .prop('DataRootPath', S.string().required())

        .prop(
            'FileHandlerConfig',
            S.oneOf([directUrlFileHandler, delegatedUrlFileHandler])
        )
        .prop('MAX_QUERY_RETRIES', S.integer())
        .prop('MAX_QUERY_DELAY', S.integer())

        .prop(
            'PagingHandlerConfig',
            S.oneOf([noPagingHandler])
        )

        .prop('QUERY_TIMEOUT', S.integer())

        .prop('QueryUri', S.string().required()),
})

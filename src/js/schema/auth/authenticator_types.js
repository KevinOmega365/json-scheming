///////////////////////////////////////////////////////////////////// import //

import S from 'fluent-json-schema'
import { strictObject } from '../../cli/schema_module.js'

///////////////////////////////////////////////////////// basicAuthenticator //

export const basicAuthenticator = strictObject()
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
    .title('Basic Auth Parameters')
    .required()
    .prop('username', S.string().required())
    .prop('password', S.string().required())
)

//////////////////////////////////////////////////////// noAuthAuthenticator //

export const noAuthAuthenticator = strictObject()
    .id('#NoAuthAuthenticator')
    .title("No Auth")
    .prop('Type',
        S.string()
            .const('Integrations.Interface.RestAPI.AuthenticationHandlers.NoAuthAuthenticator')
            .default('Integrations.Interface.RestAPI.AuthenticationHandlers.NoAuthAuthenticator')
            .required()
    )

/////////////////////////////////////// oauth2ClientCredentialsAuthenticator //

export const oauth2ClientCredentialsAuthenticator = strictObject()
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
            .title('Token Request Parameters')
            .required()
            .prop('grant_type', S.string().required())
            .prop('Client_ID', S.string().required())
            .prop('Client_Secret', S.string().required())
            .prop('scope', S.string())
    )

///////////////////////////////////////////////////////////////////////////////
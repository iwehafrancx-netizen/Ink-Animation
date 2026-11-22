# Remotion Lambda setup (fast cloud rendering)

Remotion Lambda splits a video into many small pieces and renders them at the same time on
Amazon's servers, so a render that takes hours on one machine can finish in minutes.
Cost: you pay Amazon for usage, typically cents to a few dollars per video.

---

## Part A: you (about 20-30 minutes, best on a computer, works on a phone browser)

### 1. Create an AWS account
- Go to aws.amazon.com and choose **Create an AWS Account** (needs an email and a payment card).
- Sign in to the **AWS Console**. In the top right, set the region to **US East (N. Virginia) us-east-1**.

### 2. Create the role Lambda uses
1. Console search bar: open **IAM**, then **Roles**, then **Create role**.
2. Trusted entity: **AWS service**. Use case: **Lambda**. Click **Next**, then **Next** again (skip permissions).
3. Role name: exactly `remotion-lambda-role`. Click **Create role**.
4. Open the new role, then **Add permissions**, then **Create inline policy**, then the **JSON** tab.
5. Delete what is there and paste the whole content of `docs/lambda/role-policy.json`.
6. **Next**. Policy name: `remotion-lambda-policy`. **Create policy**.

### 3. Create the user and its keys
1. **IAM**, then **Users**, then **Create user**. Name: `remotion-user`. **Next**, **Next**, **Create user**.
2. Open the user, then **Add permissions**, then **Create inline policy**, then the **JSON** tab.
3. Paste the whole content of `docs/lambda/user-policy.json`. **Next**. Name: `remotion-user-policy`. **Create policy**.
4. Still in the user: **Security credentials** tab, then **Create access key**.
   Use case: **Command Line Interface (CLI)**, tick the confirmation, **Next**, **Create access key**.
5. You now see an **Access key** and a **Secret access key**. Keep this page open.
   **Never paste these keys into the chat.**

### 4. Put the keys in the Claude environment settings (not in chat)
1. In the Claude app, open this session's **cloud environment** menu (in the session title bar), then **Edit**.
2. Under **Environment variables**, add these two lines:
   ```
   REMOTION_AWS_ACCESS_KEY_ID=<your Access key>
   REMOTION_AWS_SECRET_ACCESS_KEY=<your Secret access key>
   ```
3. Save. **Start a new session** in this environment (new sessions pick up the variables),
   and tell Claude: "Lambda keys are set, continue the Remotion Lambda setup from docs/lambda/SETUP.md".

### 5. (Recommended) Ask AWS for more parallel renders
New AWS accounts can often run only about **10 renders at the same time**. That is still faster than
this server, but asking for more makes it much faster.
- Console search: **Service Quotas**, then **AWS Lambda**, then **Concurrent executions**,
  then **Request increase at account level**: enter `1000`.
- Approval usually takes a few hours to a few days.

---

## Part B: Claude (about 15-20 minutes, in the new session)

1. Check the keys are visible: `test -n "$REMOTION_AWS_ACCESS_KEY_ID" && echo ok` (never print them).
2. Ask the user to approve network access for the AWS hosts the CLI reports as blocked
   (for example `lambda.us-east-1.amazonaws.com`, `s3.us-east-1.amazonaws.com`, `iam.amazonaws.com`,
   `servicequotas.us-east-1.amazonaws.com`, `logs.us-east-1.amazonaws.com`, and the bucket host
   `remotionlambda-useast1-XXXX.s3.us-east-1.amazonaws.com` once it exists).
3. `npx remotion lambda policies validate`: checks the AWS setup.
4. `npx remotion lambda functions deploy --memory=3009 --disk=4096 --timeout=900`
5. `python3 tools/fetch_assets.py` (if public/assets is missing), then
   `npx remotion lambda sites create src/index.ts --site-name=ink-animation`
6. Test render:
   `npx remotion lambda render ink-animation Lemonade --gl=swangle --frames-per-lambda=40 --timeout=300000`
7. Download the result from the printed S3 link and compare speed and cost.

Notes:
- 3D (Three.js) on Lambda renders with software WebGL (`--gl=swangle`), the same as this server.
  The speed comes from rendering many pieces at once.
- Remotion is free for individuals and companies of up to 3 people; bigger companies need a license.
- To delete everything later: `npx remotion lambda functions rmall` and `npx remotion lambda sites rmall`.
